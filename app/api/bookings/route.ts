import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { logger } from "@/lib/logger";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      property_id, property_title, property_image,
      user_id, user_email, user_name,
      check_in, check_out, guests,
      nights: requestedNights, price_per_night,
      subtotal, taxes, total,
      total_price
    } = body;

    // Use requestedNights if provided, else calculate
    const nights = requestedNights || Math.max(0, Math.ceil((new Date(check_out).getTime() - new Date(check_in).getTime()) / (1000 * 60 * 60 * 24)));

    // 1. Validation: Check availability calendar
    const { data: conflicts, error: checkError } = await supabase
      .from("availability_calendar")
      .select("date, status")
      .eq("property_id", property_id)
      .gte("date", check_in)
      .lt("date", check_out)
      .in("status", ["blocked", "booked"]);

    if (checkError) throw checkError;

    if (conflicts && conflicts.length > 0) {
      return NextResponse.json({ success: false, error: "Selected dates are unavailable." }, { status: 400 });
    }

    // Min/Max nights validation
    const { data: minMaxData } = await supabase
      .from("availability_calendar")
      .select("minimum_nights, maximum_nights")
      .eq("property_id", property_id)
      .eq("date", check_in)
      .single();

    if (minMaxData) {
      if (minMaxData.minimum_nights && nights < minMaxData.minimum_nights) {
        return NextResponse.json({ success: false, error: `Minimum stay is ${minMaxData.minimum_nights} nights.` }, { status: 400 });
      }
      if (minMaxData.maximum_nights && nights > minMaxData.maximum_nights) {
        return NextResponse.json({ success: false, error: `Maximum stay is ${minMaxData.maximum_nights} nights.` }, { status: 400 });
      }
    }

    // 2. Insert Booking
    const insertPayload: any = {
      property_id,
      user_id, 
      user_email, 
      check_in, 
      check_out, 
      guests,
      status: "confirmed"
    };

    // Support both old and new payload fields
    if (total_price !== undefined) insertPayload.total_price = total_price;
    if (property_title !== undefined) insertPayload.property_title = property_title;
    if (property_image !== undefined) insertPayload.property_image = property_image;
    if (user_name !== undefined) insertPayload.user_name = user_name;
    if (price_per_night !== undefined) insertPayload.price_per_night = price_per_night;
    if (subtotal !== undefined) insertPayload.subtotal = subtotal;
    if (taxes !== undefined) insertPayload.taxes = taxes;
    if (total !== undefined) insertPayload.total = total;
    if (requestedNights !== undefined) insertPayload.nights = requestedNights;

    const { data: booking, error: dbError } = await supabase
      .from("bookings")
      .insert(insertPayload)
      .select()
      .single();

    if (dbError) throw dbError;
    logger.info("✅ Booking inserted into Supabase, ID:", booking?.id);

    // 2.5 Automatically create a payout record for this booking
    try {
      // Get the host_id of the property
      const { data: propertyData } = await supabase
        .from("properties")
        .select("host_id")
        .eq("id", property_id)
        .single();
      
      const hostId = propertyData?.host_id || "unknown_host";
      const totalBookingAmt = booking.total_price || total_price || 0;
      const viloraComm = Number((totalBookingAmt * 0.15).toFixed(2));
      const hostEarningsAmt = Number((totalBookingAmt - viloraComm).toFixed(2));

      const { error: payoutError } = await supabase
        .from("payouts")
        .insert({
          booking_id: booking.id,
          property_id: property_id,
          host_id: hostId,
          total_booking_amount: totalBookingAmt,
          vilora_commission: viloraComm,
          host_payout_amount: hostEarningsAmt,
          status: "pending_settlement",
          release_date: check_out,
          settlement_received: false,
          settlement_date: null,
          notes: "Waiting for Razorpay settlement"
        });

      if (payoutError) {
        logger.error("❌ Payout creation error:", payoutError);
      } else {
        logger.info("✅ Payout record created for booking ID:", booking.id);
      }
    } catch (payErr: any) {
      logger.error("❌ Exception during payout creation:", payErr.message);
    }

    // 3. Sync to Calendar (Upsert booked dates)
    const datesToSync = [];
    let currentDate = new Date(check_in);
    const endDate = new Date(check_out);

    while (currentDate < endDate) {
      datesToSync.push({
        property_id,
        date: currentDate.toISOString().split("T")[0],
        status: "booked"
      });
      currentDate.setDate(currentDate.getDate() + 1);
    }

    if (datesToSync.length > 0) {
      const { error: syncError } = await supabase
        .from("availability_calendar")
        .upsert(datesToSync, { onConflict: "property_id,date" });
        
      if (syncError) {
        logger.error("❌ Calendar sync error:", syncError);
      } else {
        logger.info("✅ Calendar synced for", datesToSync.length, "dates");
      }
    }

    return NextResponse.json({ success: true, booking });
  } catch (error: any) {
    logger.error("❌ Bookings API error:", error.message);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const user_id = searchParams.get("user_id");

  const { data, error } = await supabase
    .from("bookings")
    .select("*")
    .eq("user_id", user_id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ bookings: data });
}
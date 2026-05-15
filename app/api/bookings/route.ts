import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      property_id, property_title, property_image,
      user_id, user_email, user_name,
      check_in, check_out, guests,
      nights, price_per_night,
      subtotal, cleaning_fee, service_fee, total
    } = body;

    const { data, error } = await supabase
      .from("bookings")
      .insert({
        property_id, property_title, property_image,
        user_id, user_email, user_name,
        check_in, check_out, guests,
        nights, price_per_night,
        subtotal, cleaning_fee, service_fee, total,
        status: "confirmed"
      })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ success: true, booking: data });
  } catch (error: any) {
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
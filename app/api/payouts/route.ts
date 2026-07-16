import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { logger } from "@/lib/logger";
import { clerkClient } from "@clerk/nextjs/server";
import { Resend } from "resend";

// Security Helper: Check if user is Admin
async function checkAdmin(userId: string) {
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from("admins")
    .select("*")
    .eq("user_id", userId);
  return (data && data.length > 0) || false;
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("user_id");

    if (!userId) {
      return NextResponse.json({ error: "Missing user_id parameter" }, { status: 400 });
    }

    const isAdmin = await checkAdmin(userId);

    const supabase = getSupabaseAdmin();
    let query = supabase.from("payouts").select("*");

    if (!isAdmin) {
      // Host view: Only query host's payouts
      query = query.eq("host_id", userId);
    }

    const { data: payouts, error } = await query.order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    // Fetch host details from Clerk for each unique host_id
    const hostIds = Array.from(new Set((payouts || []).map(p => p.host_id)));
    const hostMap: { [id: string]: string } = {};

    try {
      const client = await clerkClient();
      for (const hostId of hostIds) {
        if (!hostId) continue;
        try {
          const hostUser = await client.users.getUser(hostId);
          const fullName = hostUser.firstName ? `${hostUser.firstName} ${hostUser.lastName || ""}`.trim() : hostUser.emailAddresses[0]?.emailAddress || "Host";
          hostMap[hostId] = fullName;
        } catch (e) {
          hostMap[hostId] = "Host";
        }
      }
    } catch (err: any) {
      logger.error("❌ Failed to fetch host details from Clerk:", err.message);
    }

    const payoutsWithHostNames = (payouts || []).map(p => ({
      ...p,
      host_name: hostMap[p.host_id] || "Host"
    }));

    return NextResponse.json({ payouts: payoutsWithHostNames });
  } catch (error: any) {
    logger.error("❌ Payouts GET error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userId, payoutId, action, paymentMethod, transactionReference, adminNotes } = body;

    if (!userId || !payoutId || !action) {
      return NextResponse.json({ error: "Missing required parameters" }, { status: 400 });
    }

    // Must be Admin to update payout details
    const isAdmin = await checkAdmin(userId);
    if (!isAdmin) {
      return NextResponse.json({ error: "Unauthorized access: admin privileges required" }, { status: 403 });
    }

    // Fetch the target payout
    const supabase = getSupabaseAdmin();
    const { data: payout, error: fetchError } = await supabase
      .from("payouts")
      .select("*")
      .eq("id", payoutId)
      .single();

    if (fetchError || !payout) {
      return NextResponse.json({ error: "Payout record not found" }, { status: 404 });
    }

    if (action === "mark_settlement") {
      const newSettlementDate = new Date().toISOString();
      const checkOutDateStr = payout.release_date;

      let newStatus = payout.status;
      if (checkOutDateStr) {
        const checkoutDate = new Date(checkOutDateStr);
        checkoutDate.setHours(11, 0, 0, 0);
        // Current time is at least 24 hours after check-out time
        const threshold = new Date(checkoutDate.getTime() + 24 * 60 * 60 * 1000);
        if (new Date() >= threshold) {
          newStatus = "ready_for_release";
        }
      }

      const { data: updatedPayout, error: updateError } = await supabase
        .from("payouts")
        .update({
          settlement_received: true,
          settlement_date: newSettlementDate,
          status: newStatus,
          notes: "Razorpay settlement received."
        })
        .eq("id", payoutId)
        .select()
        .single();

      if (updateError) throw updateError;
      return NextResponse.json({ success: true, payout: updatedPayout });

    } else if (action === "release_payment") {
      // 1. Verify status is ready_for_release
      if (payout.status !== "ready_for_release") {
        return NextResponse.json({ error: "Cannot release payment: Payout status must be 'ready_for_release'" }, { status: 400 });
      }

      // 2. Verify settlement received
      if (!payout.settlement_received) {
        return NextResponse.json({ error: "Cannot release payment: Settlement not received from gateway" }, { status: 400 });
      }

      // 3. Verify checkout date check (Current time is at least 24 hours after check-out time stored in booking)
      const { data: booking, error: bookingError } = await supabase
        .from("bookings")
        .select("check_out")
        .eq("id", payout.booking_id)
        .single();

      const checkOutDateStr = booking?.check_out || payout.release_date;
      if (!checkOutDateStr) {
        return NextResponse.json({ error: "Cannot release payment: Checkout date unknown" }, { status: 400 });
      }

      const checkoutDate = new Date(checkOutDateStr);
      const threshold = new Date(checkoutDate.getTime() + 24 * 60 * 60 * 1000);
      if (new Date() < threshold) {
        return NextResponse.json({ error: `Cannot release payment: Must wait at least 24 hours post guest check-out (Checkout was at ${checkOutDateStr})` }, { status: 400 });
      }

      // 4. Verify host payout details exist and are complete
      const { data: method, error: methodError } = await supabase
        .from("host_payout_methods")
        .select("*")
        .eq("host_id", payout.host_id)
        .maybeSingle();

      if (methodError || !method) {
        return NextResponse.json({ error: "Cannot release payment: Host payout details not found" }, { status: 400 });
      }

      const isComplete = !!(
        (method.account_holder_name && method.bank_name && method.account_number && method.ifsc_code) ||
        method.upi_id
      );

      if (!isComplete) {
        return NextResponse.json({ error: "Cannot release payment: Host payout details are incomplete" }, { status: 400 });
      }

      // 3. Mark as paid
      const { data: updatedPayout, error: updateError } = await supabase
        .from("payouts")
        .update({
          status: "paid",
          paid_at: new Date().toISOString(),
          payment_method: paymentMethod || "UPI",
          transaction_reference: transactionReference || "",
          notes: adminNotes || "Payout released manually."
        })
        .eq("id", payoutId)
        .select()
        .single();

      if (updateError) throw updateError;

      // 4. Send email notification to Host
      try {
        const client = await clerkClient();
        const hostUser = await client.users.getUser(payout.host_id);
        const hostEmail = hostUser.emailAddresses[0]?.emailAddress;
        if (hostEmail) {
          const hostName = hostUser.firstName ? `${hostUser.firstName} ${hostUser.lastName || ""}`.trim() : "Valued Host";
          const resend = new Resend(process.env.RESEND_API_KEY);
          
          await resend.emails.send({
            from: "Vilora's <bookings@viloras.in>",
            to: [hostEmail],
            subject: `💰 Payout Released - Booking #${payout.booking_id}`,
            html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Payout Released - Vilora's</title>
</head>
<body style="margin:0;padding:0;background-color:#080808;font-family:'Georgia',serif;color:#fff;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#080808;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;border:1px solid rgba(201,169,110,0.25);border-radius:24px;background:#0d0d0d;overflow:hidden;">
          
          <!-- HEADER -->
          <tr>
            <td style="padding:40px;text-align:center;border-bottom:1px solid rgba(255,255,255,0.06);">
              <div style="width:48px;height:48px;background:linear-gradient(135deg,#c9a96e,#a07840);border-radius:50%;text-align:center;line-height:48px;margin:0 auto 16px;">
                <span style="font-family:Georgia,serif;font-size:24px;font-style:italic;font-weight:bold;color:#080808;">V</span>
              </div>
              <h1 style="font-family:'Cormorant Garamond',serif;font-size:28px;font-weight:300;color:#c9a96e;margin:0;">Payout <em style="color:#fff;">Released</em></h1>
            </td>
          </tr>

          <!-- CONTENT -->
          <tr>
            <td style="padding:40px;">
              <p style="font-size:16px;line-height:1.6;color:rgba(255,255,255,0.85);margin-top:0;">Dear ${hostName},</p>
              <p style="font-size:15px;line-height:1.6;color:rgba(255,255,255,0.85);">We are pleased to inform you that your host payout for Booking <strong>#${payout.booking_id}</strong> has been released and processed successfully.</p>
              
              <!-- DETAIL CARD -->
              <table width="100%" cellpadding="12" cellspacing="0" style="background:#121212;border:1px solid rgba(255,255,255,0.05);border-radius:14px;margin:24px 0;font-family:sans-serif;font-size:14px;">
                <tr>
                  <td style="color:rgba(255,255,255,0.4);">Booking ID</td>
                  <td align="right" style="color:#fff;font-weight:600;">#${payout.booking_id}</td>
                </tr>
                <tr>
                  <td style="color:rgba(255,255,255,0.4);">Total Booking Amount</td>
                  <td align="right" style="color:#fff;">₹${payout.total_booking_amount.toLocaleString("en-IN")}</td>
                </tr>
                <tr>
                  <td style="color:rgba(255,255,255,0.4);">Vilora Commission (15%)</td>
                  <td align="right" style="color:#e07070;">- ₹${payout.vilora_commission.toLocaleString("en-IN")}</td>
                </tr>
                <tr>
                  <td style="color:rgba(255,255,255,0.4);font-weight:600;">Host Earnings</td>
                  <td align="right" style="color:#c9a96e;font-weight:600;font-size:16px;">₹${payout.host_payout_amount.toLocaleString("en-IN")}</td>
                </tr>
                <tr>
                  <td style="color:rgba(255,255,255,0.4);">Payment Method</td>
                  <td align="right" style="color:#fff;">${paymentMethod || "UPI"}</td>
                </tr>
                <tr>
                  <td style="color:rgba(255,255,255,0.4);">Transaction Ref</td>
                  <td align="right" style="color:#fff;font-family:monospace;">${transactionReference || "N/A"}</td>
                </tr>
              </table>

              <p style="font-size:14px;line-height:1.6;color:rgba(255,255,255,0.65);">The funds should reflect in your registered bank account or UPI ID shortly, depending on your bank's processing times.</p>
              
              <div style="height:1px;background:rgba(255,255,255,0.06);margin:32px 0;"></div>
              
              <p style="font-size:12px;line-height:1.5;color:rgba(255,255,255,0.35);margin-bottom:0;text-align:center;">
                If you have any questions, please contact Vilora Support.<br>
                Thank you for being part of Vilora's exclusive host network.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
            `
          });
          logger.info(`✅ Payout release confirmation email sent to host ${hostEmail}`);
        }
      } catch (err: any) {
        logger.error("❌ Failed to send payout release notification email:", err.message);
      }

      return NextResponse.json({ success: true, payout: updatedPayout });

    } else {
      return NextResponse.json({ error: "Invalid action type" }, { status: 400 });
    }

  } catch (error: any) {
    logger.error("❌ Payouts POST error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

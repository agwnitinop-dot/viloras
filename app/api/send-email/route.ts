import { Resend } from "resend";
import { NextRequest, NextResponse } from "next/server";
import { formatINR } from "@/lib/preferences";
import { logger } from "@/lib/logger";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: NextRequest) {
  logger.info("📨 SEND EMAIL API REACHED");
  try {
    const {
      guestEmail,
      guestName,
      propertyTitle,
      propertyLocation,
      checkIn,
      checkOut,
      guests,
      nights,
      total,
      totalINR,
      paymentId,
    } = await req.json();
    const paidTotalINR = Number(totalINR ?? total ?? 0);
    logger.info("📤 Sending email to:", guestEmail);

    const formatDate = (dateStr: string) =>
      new Date(dateStr).toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      });

    const { data, error } = await resend.emails.send({
      from: "Vilora's <bookings@viloras.in>",
      to: [guestEmail],
      subject: `✅ Booking Confirmed - ${propertyTitle}`,
      html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Booking Confirmed - Vilora's</title>
</head>
<body style="margin:0;padding:0;background-color:#080808;font-family:'Georgia',serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#080808;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

          <!-- HEADER -->
          <tr>
            <td style="background:linear-gradient(135deg,#0d0d0d,#111);border:1px solid rgba(201,169,110,0.3);border-radius:20px 20px 0 0;padding:40px;text-align:center;">
              <table cellpadding="0" cellspacing="0" style="margin:0 auto 16px;">
                <tr>
                  <td style="width:48px;height:48px;background:linear-gradient(135deg,#c9a96e,#a07840);border-radius:50%;text-align:center;vertical-align:middle;">
                    <span style="font-family:Georgia,serif;font-size:24px;font-style:italic;font-weight:bold;color:#080808;">V</span>
                  </td>
                  <td style="padding-left:12px;">
                    <span style="font-family:Arial,sans-serif;font-size:16px;font-weight:bold;letter-spacing:4px;text-transform:uppercase;color:#c9a96e;">VILORA'S</span>
                  </td>
                </tr>
              </table>
              <p style="font-family:Arial,sans-serif;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:rgba(201,169,110,0.6);margin:0;">The World's Finest Stays</p>
            </td>
          </tr>

          <!-- SUCCESS BANNER -->
          <tr>
            <td style="background:rgba(201,169,110,0.08);border-left:1px solid rgba(201,169,110,0.3);border-right:1px solid rgba(201,169,110,0.3);padding:32px 40px;text-align:center;">
              <div style="font-size:48px;margin-bottom:12px;">✅</div>
              <h1 style="font-family:Georgia,serif;font-size:32px;font-weight:300;color:#ffffff;margin:0 0 8px;">Booking Confirmed!</h1>
              <p style="font-family:Arial,sans-serif;font-size:14px;color:rgba(255,255,255,0.5);margin:0;">Dear ${guestName}, your reservation is confirmed.</p>
            </td>
          </tr>

          <!-- PROPERTY DETAILS -->
          <tr>
            <td style="background:#0d0d0d;border-left:1px solid rgba(201,169,110,0.3);border-right:1px solid rgba(201,169,110,0.3);padding:32px 40px;">
              <h2 style="font-family:Georgia,serif;font-size:24px;font-weight:400;color:#ffffff;margin:0 0 6px;">${propertyTitle}</h2>
              <p style="font-family:Arial,sans-serif;font-size:13px;color:rgba(255,255,255,0.4);margin:0 0 28px;letter-spacing:0.5px;">📍 ${propertyLocation}</p>

              <!-- DATE GRID -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
                <tr>
                  <td width="50%" style="background:rgba(255,255,255,0.03);border:1px solid rgba(201,169,110,0.12);border-radius:12px;padding:18px 20px;">
                    <p style="font-family:Arial,sans-serif;font-size:9px;letter-spacing:2px;text-transform:uppercase;color:rgba(201,169,110,0.6);margin:0 0 6px;">Check-in</p>
                    <p style="font-family:Georgia,serif;font-size:16px;color:#ffffff;margin:0;">${formatDate(checkIn)}</p>
                    <p style="font-family:Arial,sans-serif;font-size:11px;color:rgba(255,255,255,0.3);margin:4px 0 0;">After 3:00 PM</p>
                  </td>
                  <td width="4%"></td>
                  <td width="50%" style="background:rgba(255,255,255,0.03);border:1px solid rgba(201,169,110,0.12);border-radius:12px;padding:18px 20px;">
                    <p style="font-family:Arial,sans-serif;font-size:9px;letter-spacing:2px;text-transform:uppercase;color:rgba(201,169,110,0.6);margin:0 0 6px;">Check-out</p>
                    <p style="font-family:Georgia,serif;font-size:16px;color:#ffffff;margin:0;">${formatDate(checkOut)}</p>
                    <p style="font-family:Arial,sans-serif;font-size:11px;color:rgba(255,255,255,0.3);margin:4px 0 0;">Before 11:00 AM</p>
                  </td>
                </tr>
              </table>

              <!-- GUESTS & NIGHTS -->
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
                <tr>
                  <td width="48%" style="background:rgba(255,255,255,0.03);border:1px solid rgba(201,169,110,0.1);border-radius:10px;padding:14px 18px;text-align:center;">
                    <p style="font-family:Arial,sans-serif;font-size:9px;letter-spacing:2px;text-transform:uppercase;color:rgba(201,169,110,0.5);margin:0 0 4px;">Guests</p>
                    <p style="font-family:Georgia,serif;font-size:22px;color:#c9a96e;margin:0;">${guests}</p>
                  </td>
                  <td width="4%"></td>
                  <td width="48%" style="background:rgba(255,255,255,0.03);border:1px solid rgba(201,169,110,0.1);border-radius:10px;padding:14px 18px;text-align:center;">
                    <p style="font-family:Arial,sans-serif;font-size:9px;letter-spacing:2px;text-transform:uppercase;color:rgba(201,169,110,0.5);margin:0 0 4px;">Nights</p>
                    <p style="font-family:Georgia,serif;font-size:22px;color:#c9a96e;margin:0;">${nights}</p>
                  </td>
                </tr>
              </table>

              <!-- PRICE -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background:rgba(201,169,110,0.06);border:1px solid rgba(201,169,110,0.2);border-radius:12px;padding:0;">
                <tr>
                  <td style="padding:20px 24px;">
                    <p style="font-family:Arial,sans-serif;font-size:9px;letter-spacing:2px;text-transform:uppercase;color:rgba(201,169,110,0.6);margin:0 0 8px;">Total Paid</p>
                    <p style="font-family:Georgia,serif;font-size:28px;color:#c9a96e;margin:0 0 4px;">${formatINR(paidTotalINR)}</p>
                    <p style="font-family:Arial,sans-serif;font-size:13px;color:rgba(255,255,255,0.3);margin:0;">Paid in INR via Razorpay</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- PAYMENT ID -->
          <tr>
            <td style="background:#0a0a0a;border-left:1px solid rgba(201,169,110,0.3);border-right:1px solid rgba(201,169,110,0.3);padding:20px 40px;border-top:1px solid rgba(255,255,255,0.04);">
              <p style="font-family:Arial,sans-serif;font-size:11px;color:rgba(255,255,255,0.25);margin:0;">
                Payment ID: <span style="color:rgba(255,255,255,0.4);letter-spacing:0.5px;">${paymentId}</span>
              </p>
            </td>
          </tr>

          <!-- WHAT'S NEXT -->
          <tr>
            <td style="background:#0d0d0d;border-left:1px solid rgba(201,169,110,0.3);border-right:1px solid rgba(201,169,110,0.3);padding:28px 40px;border-top:1px solid rgba(255,255,255,0.04);">
              <h3 style="font-family:Georgia,serif;font-size:18px;font-weight:400;color:#ffffff;margin:0 0 16px;">What's next?</h3>
              <table cellpadding="0" cellspacing="0" width="100%">
                ${[
                  ["📋", "Check your booking details carefully"],
                  ["📞", "Host will contact you 24hrs before check-in"],
                  ["🗺️", "Directions will be sent to your email"],
                  ["💬", "Message host for any special requests"],
                ].map(([icon, text]) => `
                <tr>
                  <td style="padding:8px 0;">
                    <table cellpadding="0" cellspacing="0">
                      <tr>
                        <td style="font-size:18px;padding-right:12px;vertical-align:middle;">${icon}</td>
                        <td style="font-family:Arial,sans-serif;font-size:13px;color:rgba(255,255,255,0.5);vertical-align:middle;">${text}</td>
                      </tr>
                    </table>
                  </td>
                </tr>`).join("")}
              </table>
            </td>
          </tr>

          <!-- CTA -->
          <tr>
            <td style="background:#0d0d0d;border-left:1px solid rgba(201,169,110,0.3);border-right:1px solid rgba(201,169,110,0.3);padding:28px 40px;text-align:center;border-top:1px solid rgba(255,255,255,0.04);">
              <a href="https://viloras.in/dashboard" style="display:inline-block;background:linear-gradient(135deg,#c9a96e,#a07840);color:#080808;text-decoration:none;border-radius:40px;padding:14px 36px;font-family:Arial,sans-serif;font-size:13px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;">
                View My Booking →
              </a>
            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td style="background:#050505;border:1px solid rgba(201,169,110,0.15);border-top:1px solid rgba(201,169,110,0.1);border-radius:0 0 20px 20px;padding:28px 40px;text-align:center;">
              <p style="font-family:Arial,sans-serif;font-size:11px;color:rgba(255,255,255,0.2);margin:0 0 8px;letter-spacing:1px;">Need help? Contact us at support@viloras.in</p>
              <p style="font-family:Arial,sans-serif;font-size:11px;color:rgba(255,255,255,0.15);margin:0;">© 2026 Vilora's, Inc. · The World's Finest Stays</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
      `,
    });

    if (error) {
      logger.error("❌ Resend email error:", error);
      return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
    }

    logger.info("✅ Email queued successfully, Resend ID:", data?.id);
    return NextResponse.json({ success: true, id: data?.id });
  } catch (error) {
    logger.error("❌ Email route unhandled error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { property_id, date, status, custom_price, minimum_nights, maximum_nights } = body;

    if (!property_id || !date || !status) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("availability_calendar")
      .upsert({
        property_id,
        date,
        status,
        custom_price,
        minimum_nights,
        maximum_nights,
      }, { onConflict: "property_id,date" })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

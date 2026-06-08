import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { property_id, startDate, endDate, status, custom_price, minimum_nights, maximum_nights } = body;

    if (!property_id || !startDate || !endDate || !status) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
    }

    const datesToUpdate = [];
    let currentDate = new Date(startDate);
    const end = new Date(endDate);

    while (currentDate <= end) {
      datesToUpdate.push({
        property_id,
        date: currentDate.toISOString().split("T")[0],
        status,
        custom_price,
        minimum_nights,
        maximum_nights,
      });
      currentDate.setDate(currentDate.getDate() + 1);
    }

    const { data, error } = await supabase
      .from("availability_calendar")
      .upsert(datesToUpdate, { onConflict: "property_id,date" })
      .select();

    if (error) throw error;

    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

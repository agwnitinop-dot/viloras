import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// GET - fetch reviews for a property
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const property_id = searchParams.get("property_id");
  const user_id = searchParams.get("user_id");

  let query = supabase
    .from("reviews")
    .select("*")
    .order("created_at", { ascending: false });

  if (property_id) query = query.eq("property_id", parseInt(property_id));
  if (user_id) query = query.eq("user_id", user_id);

  const { data, error } = await query;

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ reviews: data });
}

// POST - create a new review
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      booking_id, property_id, user_id, user_name,
      user_avatar, rating, cleanliness, location,
      checkin, communication, value, text,
    } = body;

    // Check if review already exists for this booking
    const { data: existing } = await supabase
      .from("reviews")
      .select("id")
      .eq("booking_id", booking_id)
      .single();

    if (existing) {
      return NextResponse.json({ error: "Review already exists for this booking" }, { status: 400 });
    }

    const { data, error } = await supabase.from("reviews").insert({
      booking_id, property_id, user_id, user_name,
      user_avatar, rating, cleanliness, location,
      checkin, communication, value, text,
    }).select().single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true, review: data });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// PATCH - update a review
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, user_id, rating, cleanliness, location, checkin, communication, value, text } = body;

    const { data, error } = await supabase
      .from("reviews")
      .update({ rating, cleanliness, location, checkin, communication, value, text, updated_at: new Date().toISOString() })
      .eq("id", id)
      .eq("user_id", user_id)
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true, review: data });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// DELETE - delete a review
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const user_id = searchParams.get("user_id");

    const { error } = await supabase
      .from("reviews")
      .delete()
      .eq("id", id!)
      .eq("user_id", user_id!);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
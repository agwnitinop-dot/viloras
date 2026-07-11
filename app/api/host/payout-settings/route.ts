import { getAuth, clerkClient } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";

// Initialize Supabase authenticated client helper
async function getSupabaseClient(req: NextRequest) {
  const { sessionId } = getAuth(req);
  if (!sessionId) return null;
  const client = await clerkClient();
  const token = await client.sessions.getToken(sessionId, "supabase");
  
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      global: {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    }
  );
}

export async function GET(req: NextRequest) {
  try {
    const { userId } = getAuth(req);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabaseClient = await getSupabaseClient(req);
    if (!supabaseClient) {
      return NextResponse.json({ error: "Failed to authenticate with database" }, { status: 401 });
    }

    // Fetch the single row for this host
    const { data, error } = await supabaseClient
      .from("host_payout_methods")
      .select("*")
      .eq("host_id", userId)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return NextResponse.json({ method: data || null });
  } catch (error: any) {
    logger.error("❌ Payout settings GET error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { userId } = getAuth(req);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      accountHolderName,
      bankName,
      accountNumber,
      ifscCode,
      upiId,
      preferredMethod, // 'bank' | 'upi'
    } = body;

    const supabaseClient = await getSupabaseClient(req);
    if (!supabaseClient) {
      return NextResponse.json({ error: "Failed to authenticate with database" }, { status: 401 });
    }

    // Fetch if a record already exists
    const { data: existing, error: fetchError } = await supabaseClient
      .from("host_payout_methods")
      .select("id")
      .eq("host_id", userId)
      .maybeSingle();

    if (fetchError) {
      throw fetchError;
    }

    const payload = {
      host_id: userId,
      account_holder_name: accountHolderName || null,
      bank_name: bankName || null,
      account_number: accountNumber || null,
      ifsc_code: ifscCode || null,
      upi_id: upiId || null,
      preferred_method: preferredMethod || "bank",
      is_default: true,
      updated_at: new Date().toISOString(),
    };

    let result;
    if (existing) {
      // Update
      const { data, error } = await supabaseClient
        .from("host_payout_methods")
        .update(payload)
        .eq("id", existing.id)
        .select()
        .single();
      if (error) throw error;
      result = data;
    } else {
      // Insert
      const { data, error } = await supabaseClient
        .from("host_payout_methods")
        .insert([{ ...payload, created_at: new Date().toISOString() }])
        .select()
        .single();
      if (error) throw error;
      result = data;
    }

    return NextResponse.json({ success: true, method: result });
  } catch (error: any) {
    logger.error("❌ Payout settings POST error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

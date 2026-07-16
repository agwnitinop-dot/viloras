import { auth } from "@clerk/nextjs/server";
import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";

// Initialize Supabase client
function getSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  if (!url || !key) {
    throw new Error("Supabase URL or Key is not configured in environment variables");
  }
  
  return createClient(url, key);
}

// Verify environment variables on load
function verifyEnv() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    logger.info("⚠️ Warning: NEXT_PUBLIC_SUPABASE_URL is missing in environment variables");
  }
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    logger.info("⚠️ Warning: SUPABASE_SERVICE_ROLE_KEY is missing in environment variables");
  }
  if (!process.env.CLERK_SECRET_KEY) {
    logger.info("⚠️ Warning: CLERK_SECRET_KEY is missing in environment variables");
  }
}

export async function GET(req: NextRequest) {
  logger.info("ℹ️ Payout Settings API GET entered");
  try {
    verifyEnv();

    // Clerk Auth result
    const authResult = await auth();
    logger.info("ℹ️ Clerk auth result resolved");

    const userId = authResult.userId;
    logger.info(`ℹ️ userId: ${userId}`);

    if (!userId) {
      logger.info("ℹ️ No userId found, returning 401");
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Supabase client creation
    const supabaseClient = getSupabaseClient();
    logger.info("ℹ️ Supabase client created");

    // Query executed
    logger.info(`ℹ️ Query executing: SELECT FROM host_payout_methods WHERE host_id = ${userId}`);
    const { data, error } = await supabaseClient
      .from("host_payout_methods")
      .select("*")
      .eq("host_id", userId)
      .maybeSingle();

    if (error) {
      logger.error(`❌ Query error: ${JSON.stringify(error)}`);
      throw error;
    }

    logger.info(`ℹ️ Query response: ${JSON.stringify(data)}`);
    return NextResponse.json({ method: data || null });
  } catch (error: any) {
    logger.error(`❌ Payout settings GET exception: ${error.message}`);
    return NextResponse.json({
      success: false,
      error: error.message,
      stack: error.stack
    }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  logger.info("ℹ️ Payout Settings API POST entered");
  try {
    verifyEnv();

    // Clerk Auth result
    const authResult = await auth();
    logger.info("ℹ️ Clerk auth result resolved");

    const userId = authResult.userId;
    logger.info(`ℹ️ userId: ${userId}`);

    if (!userId) {
      logger.info("ℹ️ No userId found, returning 401");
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

    // Supabase client creation
    const supabaseClient = getSupabaseClient();
    logger.info("ℹ️ Supabase client created");

    // Fetch if a record already exists
    logger.info(`ℹ️ Query executing: SELECT id FROM host_payout_methods WHERE host_id = ${userId}`);
    const { data: existing, error: fetchError } = await supabaseClient
      .from("host_payout_methods")
      .select("id")
      .eq("host_id", userId)
      .maybeSingle();

    if (fetchError) {
      logger.error(`❌ Query error: ${JSON.stringify(fetchError)}`);
      throw fetchError;
    }

    logger.info(`ℹ️ Query response (existing check): ${JSON.stringify(existing)}`);

    const payload: any = {
      host_id: userId,
      account_holder_name: accountHolderName || null,
      bank_name: bankName || null,
      account_number: accountNumber || null,
      ifsc_code: ifscCode || null,
      upi_id: upiId || null,
      is_default: true,
      updated_at: new Date().toISOString(),
    };

    let result;
    if (existing) {
      // Update (with fallback retry if preferred_method does not exist in schema)
      logger.info(`ℹ️ Query executing: UPDATE host_payout_methods SET preferred_method = ${preferredMethod} WHERE id = ${existing.id}`);
      const { data, error } = await supabaseClient
        .from("host_payout_methods")
        .update({ ...payload, preferred_method: preferredMethod || "bank" })
        .eq("id", existing.id)
        .select()
        .single();
      
      if (error) {
        logger.error(`❌ Query error (with preferred_method): ${JSON.stringify(error)}`);
        // If column preferred_method is not present in schema, retry without it
        if (error.code === "PGRST204" || error.message.includes("preferred_method") || error.code === "42703") {
          logger.info("ℹ️ Column 'preferred_method' not found. Retrying update without it.");
          const { data: retryData, error: retryError } = await supabaseClient
            .from("host_payout_methods")
            .update(payload)
            .eq("id", existing.id)
            .select()
            .single();
          if (retryError) {
            logger.error(`❌ Query error (retry): ${JSON.stringify(retryError)}`);
            throw retryError;
          }
          result = retryData;
        } else {
          throw error;
        }
      } else {
        result = data;
      }
    } else {
      // Insert (with fallback retry if preferred_method does not exist in schema)
      logger.info(`ℹ️ Query executing: INSERT INTO host_payout_methods (preferred_method) VALUES (${preferredMethod})`);
      const { data, error } = await supabaseClient
        .from("host_payout_methods")
        .insert([{ ...payload, preferred_method: preferredMethod || "bank", created_at: new Date().toISOString() }])
        .select()
        .single();

      if (error) {
        logger.error(`❌ Query error (with preferred_method): ${JSON.stringify(error)}`);
        // If column preferred_method is not present in schema, retry without it
        if (error.code === "PGRST204" || error.message.includes("preferred_method") || error.code === "42703") {
          logger.info("ℹ️ Column 'preferred_method' not found. Retrying insert without it.");
          const { data: retryData, error: retryError } = await supabaseClient
            .from("host_payout_methods")
            .insert([{ ...payload, created_at: new Date().toISOString() }])
            .select()
            .single();
          if (retryError) {
            logger.error(`❌ Query error (retry): ${JSON.stringify(retryError)}`);
            throw retryError;
          }
          result = retryData;
        } else {
          throw error;
        }
      } else {
        result = data;
      }
    }

    logger.info(`ℹ️ Query response (insert/update): ${JSON.stringify(result)}`);
    return NextResponse.json({ success: true, method: result });
  } catch (error: any) {
    logger.error(`❌ Payout settings POST exception: ${error.message}`);
    return NextResponse.json({
      success: false,
      error: error.message,
      stack: error.stack
    }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { blockScriptedRequest, isValidLeadEmail } from "@/lib/leadGuard";
import { supabase } from "@/lib/supabaseServer";

export async function POST(req: Request) {
  try {
    const blocked = blockScriptedRequest(req);
    if (blocked) return blocked;

    const { email, zip, firstName, lastName, phone, leadSource } = await req.json();

    if (!isValidLeadEmail(email)) {
      return NextResponse.json({ error: "Missing email" }, { status: 400 });
    }

    const { error } = await supabase
      .from("franchise_leads")
      .upsert(
        {
          email,
          zip: zip || null,
          first_name: firstName || null,
          last_name: lastName || null,
          phone: phone || null,
          source: leadSource || "short_full",
          stage: "hero_completed",
          completed_at: new Date().toISOString(),
        },
        { onConflict: "email" }
      );

    if (error) {
      console.error("Supabase short form error:", error);
      return NextResponse.json({ error: "DB insert failed" }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Short DB error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { blockScriptedRequest, isValidLeadEmail } from "@/lib/leadGuard";
import { supabase } from "@/lib/supabaseServer";

export async function POST(req: Request) {
  try {
    const blocked = blockScriptedRequest(req);
    if (blocked) return blocked;

    const body = await req.json();

    const {
      email,
      firstName,
      lastName,
      phone,
      zip,
      state,
      primaryGoal,
      liquidAssets,
      netWorth,
      creditScore,
      leadSource,
    } = body;

    if (!isValidLeadEmail(email)) {
      return NextResponse.json(
        { error: "Email required" },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from("franchise_leads")
      .upsert(
        {
          email,
          first_name: firstName,
          last_name: lastName,
          phone,
          zip,
          state,
          primary_goal: primaryGoal,
          liquid_assets: liquidAssets,
          net_worth: netWorth,
          credit_score: creditScore,
          source: leadSource || "long_form",
          stage: "long_completed",
          completed_at: new Date().toISOString(),
        },
        { onConflict: "email" }
      );

    if (error) {
      console.error("Supabase long error:", error);
      return NextResponse.json({ error: "DB error" }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Submission failed" },
      { status: 500 }
    );
  }
}

import { NextResponse, after } from "next/server";
import { supabase } from "@/lib/supabaseServer";
import { syncPartialToAC } from "@/lib/acPartial";
import { blockScriptedRequest, isValidLeadEmail } from "@/lib/leadGuard";

export async function POST(req: Request) {
  try {
    const blocked = blockScriptedRequest(req);
    if (blocked) return blocked;

    const { email, leadSource, attribution } = await req.json();

    if (!isValidLeadEmail(email)) {
      return NextResponse.json({ error: "Email required" }, { status: 400 });
    }

    // after() keeps the function alive until the AC sync finishes. A bare
    // fire-and-forget promise gets frozen once the response is sent, which
    // left partials in AC with no "Incomplete Lead" tag.
    after(() => syncPartialToAC({ email, attribution }));

    const { error } = await supabase
      .from("franchise_leads")
      .upsert(
        {
          email,
          source: leadSource || "short_partial",
          stage: "hero_step1",
        },
        { onConflict: "email" }
      );

    if (error) {
      console.error("Supabase step1 error:", error);
      return NextResponse.json({ error: "DB error" }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Step1 error:", err);
    return NextResponse.json({ error: "Submission failed" }, { status: 500 });
  }
}

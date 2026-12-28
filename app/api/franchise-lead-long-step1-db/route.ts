import { NextResponse, after } from "next/server";
import { supabase } from "@/lib/supabaseServer";
import { syncPartialToAC } from "@/lib/acPartial";
import {
  blockScriptedRequest,
  isValidLeadEmail,
  isValidName,
  isValidUSPhone,
} from "@/lib/leadGuard";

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
      leadSource,
      attribution,
    } = body;

    if (
      !isValidLeadEmail(email) ||
      (firstName && !isValidName(firstName)) ||
      (lastName && !isValidName(lastName)) ||
      (phone && !isValidUSPhone(phone))
    ) {
      return NextResponse.json(
        { error: "Please provide valid contact details." },
        { status: 400 }
      );
    }

    // after() keeps the function alive until the AC sync finishes. A bare
    // fire-and-forget promise gets frozen once the response is sent, which
    // left partials in AC with no "Incomplete Lead" tag.
    after(() => syncPartialToAC({ email, firstName, lastName, phone, zip, liquidAssets, attribution }));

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
          source: leadSource || "long_form",
          stage: "long_started",
        },
        { onConflict: "email" }
      );

    if (error) {
      console.error("Supabase long step 1 error:", error);
      return NextResponse.json(
        { error: "DB insert failed" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Long step 1 server error:", err);
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}

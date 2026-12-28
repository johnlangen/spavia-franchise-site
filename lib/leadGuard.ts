// Shared spam checks for every public endpoint that can create a lead.
// Added 12/28/2026 after scripted posts to the lead and chat endpoints put
// fake contacts and deals into ActiveCampaign. Rules were backtested against
// the most recent real leads; keep them conservative, a blocked real lead
// costs far more than a junk contact.

// Domains reserved for testing (RFC 2606 / 6761), plus b.com ("a@b.com").
const TEST_DOMAIN =
  /(^|\.)(example\.(com|net|org)|example|test|invalid|localhost|local)$|^(b|test)\.com$/;

export function isValidLeadEmail(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const email = value.trim().toLowerCase();
  if (email.length > 254) return false;
  const match = /^([a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64})@([a-z0-9-]+(?:\.[a-z0-9-]+)+)$/.exec(email);
  if (!match) return false;
  const [, local, domain] = match;
  if (TEST_DOMAIN.test(domain)) return false;
  // Gmail ignores dots, so bots reuse one inbox as "l.aws.onpk.u6fxx.w5x@".
  if (/^(gmail|googlemail)\.com$/.test(domain) && local.split(".").length > 4) {
    return false;
  }
  return true;
}

// US/Canada numbering plan: area code and exchange never start with 0 or 1.
export function isValidUSPhone(value: unknown): boolean {
  const digits = String(value ?? "").replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  return /^[2-9]\d{2}[2-9]\d{6}$/.test(digits);
}

export function isValidZip(value: unknown): boolean {
  const zip = String(value ?? "").trim();
  return /^\d{5}$/.test(zip) && zip !== "00000";
}

export function isValidName(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.length <= 80 &&
    !/[<>={}]|https?:/i.test(value)
  );
}

// Browsers always send Origin on these requests; simple scripts usually don't.
export function isSameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

// Best effort: memory is per server instance, so this slows a burst from one
// address rather than guaranteeing a hard cap.
const hits = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 20;

export function isRateLimited(req: Request): boolean {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const entry = hits.get(ip);
  if (!entry || now > entry.resetAt) {
    hits.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count++;
  return entry.count > MAX_REQUESTS;
}

/** Returns an error response for scripted traffic, or null to continue. */
export function blockScriptedRequest(req: Request): Response | null {
  if (!isSameOrigin(req)) {
    return Response.json({ error: "Request not allowed." }, { status: 403 });
  }
  if (isRateLimited(req)) {
    return Response.json(
      { error: "Too many requests. Please try again later." },
      { status: 429 }
    );
  }
  return null;
}

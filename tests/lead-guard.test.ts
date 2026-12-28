// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  isValidLeadEmail,
  isValidName,
  isValidUSPhone,
  isValidZip,
} from "../lib/leadGuard";

const { upsert, eq } = vi.hoisted(() => ({
  upsert: vi.fn(async () => ({ error: null })),
  eq: vi.fn(async () => ({ error: null })),
}));
vi.mock("@/lib/supabaseServer", () => ({
  supabase: { from: () => ({ upsert, update: () => ({ eq }) }) },
}));
vi.mock("@anthropic-ai/sdk", () => ({ default: class {} }));
vi.mock("next/server", async (orig) => ({
  ...(await orig<typeof import("next/server")>()),
  after: (fn: () => unknown) => fn(),
}));

import { POST as shortLead } from "../app/api/franchise-lead/route";
import { POST as longLead } from "../app/api/franchise-lead-long/route";
import { POST as step1 } from "../app/api/franchise-lead-step1/route";
import { POST as longStep1 } from "../app/api/franchise-lead-long-step1-db/route";
import { POST as chat, PATCH as chatEmail } from "../app/api/chat/route";

const fetchMock = vi.fn();
let ip = 0;
const request = (body: unknown, origin: string | null = "https://www.spaviafranchise.com", addr?: string) =>
  new Request("https://www.spaviafranchise.com/api/x", {
    method: "POST",
    headers: {
      host: "www.spaviafranchise.com",
      "x-forwarded-for": addr ?? `10.0.0.${++ip}`,
      ...(origin ? { origin } : {}),
    },
    body: JSON.stringify(body),
  });
const good = {
  email: "dana.smith@gmail.com",
  firstName: "Dana",
  lastName: "O'Brien-Smith",
  phone: "+1 720-243-3686",
  zip: "80202",
  sessionId: "s1",
  leadSource: "homepage-hero",
};

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockReset();
  fetchMock.mockImplementation(async () =>
    Response.json({ contact: { id: "1" }, tags: [], tag: { id: "9" }, contactTags: [] })
  );
});
afterEach(() => vi.unstubAllGlobals());

describe("lead checks", () => {
  it.each(["r0@example.com", "qa.probe+2@example.com", "a@b.com", "x@foo.test", "nope", "", null, { a: 1 },
    "l.aws.onpk.u6fxx.w5x.sand.r.a@gmail.com"])("rejects email %s", (e) => expect(isValidLeadEmail(e)).toBe(false));
  it.each(["dana@gmail.com", " Mary.Ann.Lee@gmail.com ", "j+spa@my-co.co.uk", "a.b.c.d.e.f@company.com", "me@testspa.com"])(
    "accepts email %s", (e) => expect(isValidLeadEmail(e)).toBe(true));
  it("checks phone, ZIP and name", () => {
    expect(isValidUSPhone("0000000000")).toBe(false);
    expect(isValidUSPhone("5300244591")).toBe(false);
    expect(isValidUSPhone("(719) 452-0047")).toBe(true);
    expect(isValidUSPhone("+17203272222")).toBe(true);
    expect(isValidZip("00000")).toBe(false);
    expect(isValidZip("02110")).toBe(true);
    expect(isValidName("x' OR '1'='1")).toBe(false);
    expect(isValidName("Lili'Uokalani")).toBe(true);
  });
});

describe.each([
  ["short", shortLead], ["long", longLead], ["step 1", step1],
  ["long step 1", longStep1], ["chat email", chatEmail],
])("%s endpoint", (_name, handler) => {
  it("sends a real lead to ActiveCampaign", async () => {
    expect((await handler(request(good))).status).toBe(200);
    expect(fetchMock).toHaveBeenCalled();
  });
  it("creates nothing for test emails or requests from outside the site", async () => {
    expect((await handler(request({ ...good, email: "r2@example.com" }))).status).toBe(400);
    expect((await handler(request(good, null))).status).toBe(403);
    expect((await handler(request(good, "https://evil.com"))).status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

it("slows repeated requests from one address", async () => {
  let last = 0;
  for (let i = 0; i < 21; i++) last = (await step1(request(good, undefined, "9.9.9.9"))).status;
  expect(last).toBe(429);
});
it("refuses chat messages from outside the site", async () => {
  expect((await chat(request({ messages: [{ role: "user", content: "hi" }] }, null))).status).toBe(403);
});

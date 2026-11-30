"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import Breadcrumbs from "./Breadcrumbs";
import Footer from "./Footer";
import FranchiseeVideoTestimonial from "./FranchiseeVideoTestimonial";
import NavBar from "./NavBar";
import { ThemeProvider } from "./ThemeProvider";

const ALLISON_CALENDLY_URL =
  "https://calendly.com/allison-spaviadayspa/discovery-call";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export default function ThankYouContent({ ceo = false }: { ceo?: boolean }) {
  // Calendly only posts calendly.event_scheduled to the parent page when the
  // iframe URL carries embed_domain + embed_type (its widget.js adds them).
  const [embedDomain, setEmbedDomain] = useState("");

  // Track bookings made in the embedded Calendly (it posts a message on schedule)
  useEffect(() => {
    if (!ceo) return;
    setEmbedDomain(window.location.hostname);
    const onMessage = (e: MessageEvent) => {
      if (
        e.origin === "https://calendly.com" &&
        e.data?.event === "calendly.event_scheduled" &&
        typeof window.gtag === "function"
      ) {
        window.gtag("event", "ceo_call_booked", { source: "thank_you_embed" });
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [ceo]);
  return (
    <ThemeProvider>
      <main id="main-content" className="flex flex-col min-h-screen">
        <div className="bg-black brand-dark">
          <NavBar />
        </div>
        <div className="bg-white brand-light">
          <Breadcrumbs items={[{ label: "Thank You" }]} />
        </div>

        {/* ── Section 1: Thank You (white) ── */}
        <section className="bg-white px-6 pt-12 pb-16 md:pt-16 md:pb-20 brand-light">
          <div className="max-w-3xl mx-auto text-center">
            <motion.div
              initial={false}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-[#b38a5f]/10"
            >
              <Check className="h-8 w-8 text-[var(--accent-text)]" strokeWidth={3} />
            </motion.div>

            <motion.h1
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="text-3xl md:text-5xl font-bold text-gray-900 font-[family-name:var(--font-recoleta)] mb-4"
            >
              {ceo
                ? "You're In: Meet Our Founder"
                : "You're In — We'll Be In Touch"}
            </motion.h1>

            <motion.p
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="text-gray-700 text-lg leading-relaxed max-w-xl mx-auto mb-6"
            >
              {ceo
                ? "Thank you for sharing your plans. Pick a time below to meet one-on-one with Allison Langenderfer, Spavia's co-founder, and explore your goals, your market and whether Spavia is a fit."
                : "Our founding team will review your inquiry and reach out within one business day. Your first conversation covers your goals, your market and the questions that matter to you."}
            </motion.p>

            {!ceo && (
              <motion.div
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
              >
                <Link
                  href="/steps-to-ownership"
                  className="inline-block bg-[#b38a5f] text-black font-semibold px-8 py-4 rounded-sm hover:bg-[#b09466] transition text-lg"
                >
                  See the Steps to Ownership →
                </Link>
                <p className="mt-3 text-sm text-gray-500">
                  In a hurry? Email{" "}
                  <a
                    href="mailto:allison@spaviadayspa.com"
                    className="text-[var(--accent-text)] font-medium hover:underline"
                  >
                    allison@spaviadayspa.com
                  </a>{" "}
                  and we&apos;ll get right back to you.
                </p>
              </motion.div>
            )}
          </div>
        </section>

        {/* ── Qualified path: embedded intro-call calendar ── */}
        {ceo && (
          <section className="bg-white px-4 pb-16 brand-light">
            <div className="max-w-4xl mx-auto">
              <div className="rounded-sm overflow-hidden border border-gray-200">
                <iframe
                  src={
                    ALLISON_CALENDLY_URL +
                    "?hide_gdpr_banner=1&primary_color=806240&embed_type=Inline" +
                    (embedDomain ? "&embed_domain=" + encodeURIComponent(embedDomain) : "")
                  }
                  width="100%"
                  height="720"
                  frameBorder="0"
                  title="Schedule a discovery call with Allison Langenderfer, Spavia co-founder"
                  className="block"
                />
              </div>
              <p className="mt-3 text-center text-sm text-gray-500">
                Prefer we reach out instead? We&apos;ll email you within one
                business day either way.
              </p>
            </div>
          </section>
        )}

        {/* ── Owner testimonial — warms up the call before it happens ── */}
        <section className="bg-gray-50 px-6 py-14 md:py-16 brand-light">
          <FranchiseeVideoTestimonial
            eyebrow="In Their Words"
            heading={
              ceo
                ? "Before Your Call, Hear From an Owner"
                : "While You Wait, Hear From an Owner"
            }
            intro="Merirae and her husband own Spavia Reno. She talks about why she wishes they had started sooner."
          />
        </section>

        {/* ── Section 2: What to expect (black) ── */}
        <section className="bg-black px-6 py-14 md:py-16 relative brand-dark">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#C2A878] to-transparent" />

          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold text-white text-center mb-3 font-[family-name:var(--font-recoleta)]">
              What Happens Next
            </h2>
            <p className="text-white/60 text-center mb-10 max-w-xl mx-auto">
              We&apos;ve already received your information. Here&apos;s what to expect from here.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-6">
              {[
                ceo
                  ? {
                      number: "1",
                      title: "Your Discovery Call",
                      description:
                        "A one-on-one discovery call with Allison Langenderfer, our co-founder, covering your goals, your market, and how Spavia works.",
                    }
                  : {
                      number: "1",
                      title: "Your Discovery Call",
                      description:
                        "A conversation with Allison, our co-founder. She'll learn about your goals and walk you through Spavia's franchise model.",
                    },
                ceo
                  ? {
                      number: "2",
                      title: "Brand Overview to Validation",
                      description:
                        "A Brand Overview, FDD Review, and a look at your market and our support, marketing, operations, and economics. Then we connect you with current Spavia franchise partners.",
                    }
                  : {
                      number: "2",
                      title: "Brand Overview to Validation",
                      description:
                        "A Brand Overview, FDD Review, and a look at your market and our support, marketing, operations, and economics. Then we connect you with current Spavia franchise partners.",
                    },
                {
                  number: "3",
                  title: "Meet the Team Day",
                  description:
                    "Visit Spavia HQ in Denver, meet leadership and current franchise partners, then we mutually decide on a franchise award.",
                },
              ].map((step, idx) => (
                <motion.div
                  key={idx}
                  initial={false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 * idx }}
                  className="flex flex-row md:flex-col items-start gap-4 md:gap-0 md:text-center"
                >
                  <div className="flex-shrink-0 h-12 w-12 md:h-14 md:w-14 rounded-full border-2 border-[#b38a5f] flex items-center justify-center md:mx-auto md:mb-5">
                    <span className="text-[var(--accent-text)] text-xl md:text-2xl font-bold font-[family-name:var(--font-recoleta)]">
                      {step.number}
                    </span>
                  </div>

                  <div className="flex-1">
                    <h3 className="text-lg md:text-xl font-semibold text-white mb-2">
                      {step.title}
                    </h3>
                    <p className="text-white/60 text-sm leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="mt-12 text-center">
              <Link
                href="/why-spavia"
                className="inline-block bg-[#b38a5f] text-black font-semibold px-6 py-3 rounded-sm hover:bg-[#b09466] transition"
              >
                Explore Why Spavia While You Wait
              </Link>
            </div>
          </div>

          <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#C2A878] to-transparent" />
        </section>

        <Footer />
      </main>
    </ThemeProvider>
  );
}

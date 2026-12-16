
import { Link } from "react-router-dom";
import { useState } from "react";
import { profile } from "../data/portfolio";

export default function ContactPage() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!profile.email) return;
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {}
  };

  return (
    <div className="pt-[124px] pb-16 md:pt-[144px]">
      <div className="helin-case-container flex flex-col items-center text-center">
        <Link
          to="/"
          className="inline-flex h-[30px] items-center gap-1.5 rounded-[8px] border border-[rgba(19,19,19,0.12)] bg-white px-3 text-[14px] text-[rgba(19,19,19,0.44)] transition-colors hover:border-[rgba(19,19,19,0.28)] hover:text-[#131313]"
        >
          <span aria-hidden="true">&larr;</span>
          <span>Back to home</span>
        </Link>

        <header className="mt-10 flex flex-col items-center">
          <h1 className="bg-white px-3 py-0.5 font-helin-italic text-[32px] font-normal leading-[1.32] tracking-[0.32px] text-[#131313]">
            Let&apos;s start a conversation!
          </h1>
          <p className="mt-2 max-w-[500px] bg-white px-3 py-1 text-[16px] sm:text-[18px] leading-[1.4] tracking-[0.36px] text-[#131313]">
            {profile.availabilityNote ? (
              <>
                {profile.availabilityNote}{" "}
                <span className="text-[var(--ink-role)]">Say hello!</span>
              </>
            ) : (
              <span className="text-[var(--ink-role)]">Say hello!</span>
            )}
          </p>
          <p className="mt-6 bg-white px-3 py-0.5 font-helin-cue text-[14px] leading-[19.6px]">
            Copy email or click directly to compose
          </p>
        </header>

        <section className="mt-10 flex w-full max-w-[460px] flex-wrap items-center justify-between gap-4 rounded-[12px] border border-[var(--border-hairline)] bg-white px-5 py-4 text-left">
          {profile.email ? (
            <a
              href={`mailto:${profile.email}`}
              className="text-[17px] font-medium tracking-[-0.02em] text-[#131313] hover:text-[var(--accent-link)]"
            >
              {profile.email}
            </a>
          ) : (
            <span data-slot className="text-[17px] text-[var(--ink-category)]">
              [add email]
            </span>
          )}

          <button
            type="button"
            onClick={handleCopy}
            disabled={!profile.email}
            className="rounded-[8px] border border-[rgba(19,19,19,0.16)] px-3.5 py-1.5 text-[13px] text-[#131313] hover:bg-[var(--bg-plate)] disabled:cursor-not-allowed disabled:opacity-55"
          >
            {copied ? "Copied" : "Copy address"}
          </button>
        </section>
      </div>
    </div>
  );
}

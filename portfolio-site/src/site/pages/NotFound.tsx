import { Link } from "react-router-dom";

// Same frame as AMOGHA's Contact page: back link, italic heading, one line.
export default function NotFound() {
  return (
    <div className="pt-[124px] pb-16 md:pt-[144px]">
      <div className="helin-case-container flex flex-col items-center text-center">
        <Link
          to="/"
          className="inline-flex h-[30px] items-center gap-1.5 rounded-[8px] border border-[rgba(19,19,19,0.12)] bg-[var(--bg-canvas)] px-3 text-[14px] text-[var(--ink-secondary)] transition-colors hover:border-[rgba(19,19,19,0.28)] hover:text-[#131313]"
        >
          <span aria-hidden="true">&larr;</span>
          <span>Back to home</span>
        </Link>
        <h1 className="mt-10 bg-[var(--bg-canvas)] px-3 py-0.5 font-helin-italic text-[32px] font-normal leading-[1.32] tracking-[0.32px] text-[#131313]">
          This page does not exist.
        </h1>
        <p className="mt-2 max-w-[500px] bg-[var(--bg-canvas)] px-3 py-1 text-[16px] sm:text-[18px] leading-[1.4] tracking-[0.36px] text-[var(--ink-role)]">
          The link may be old.
        </p>
      </div>
    </div>
  );
}

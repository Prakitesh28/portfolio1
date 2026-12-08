import Link from "next/link";

export function TopBar() {
  return (
    <header className="w-full px-5 sm:px-10 py-5">
      <nav
        aria-label="Primary"
        className="mx-auto max-w-[1120px] flex items-center justify-between gap-3 text-[11px] sm:text-[13px] font-bold uppercase tracking-[0.06em] text-[#2D1B19]"
      >
        <Link href="/" className="hover:underline underline-offset-4 whitespace-nowrap">
          PRAKITESH BAKSHI
        </Link>
        <a
          href="#deepfake-detection"
          className="hover:underline underline-offset-4 whitespace-nowrap"
        >
          THINGS I BUILD
        </a>
        <a
          href="/cv.pdf"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:underline underline-offset-4 whitespace-nowrap"
        >
          RESUME
        </a>
      </nav>
    </header>
  );
}

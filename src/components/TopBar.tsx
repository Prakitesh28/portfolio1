import Link from "next/link";

export function TopBar() {
  return (
    <header className="sticky top-2 z-40 w-full px-3 sm:px-8 pt-2">
      <nav
        aria-label="Primary"
        className="glass-surface mx-auto max-w-[1120px] rounded-full border border-[#2D1B19] px-4 sm:px-8 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-4 text-[10px] sm:text-[13px] font-bold uppercase tracking-[0.05em] text-[#2D1B19]"
      >
        <Link href="/" className="hover:underline underline-offset-4 whitespace-nowrap">
          PRAKITESH BAKSHI
        </Link>
        <div className="flex items-center gap-3 sm:gap-6">
          <a
            href="#deepfake-detection"
            className="hover:underline underline-offset-4 whitespace-nowrap"
          >
            THINGS I BUILD
          </a>
          <a
            href="#contact"
            className="hover:underline underline-offset-4 whitespace-nowrap"
          >
            CONTACT
          </a>
          <a
            href="/cv.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline underline-offset-4 whitespace-nowrap"
          >
            RESUME
          </a>
        </div>
      </nav>
    </header>
  );
}

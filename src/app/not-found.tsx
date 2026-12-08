import Link from "next/link";
import { TopBar } from "@/components/TopBar";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#FEF8F7] text-[#2D1B19] flex flex-col">
      <TopBar />
      <main
        id="main-content"
        className="flex-1 px-5 sm:px-8 py-16 flex flex-col items-center justify-center text-center"
      >
        <h1 className="font-display lowercase text-[clamp(5rem,20vw,12rem)] leading-[0.85] tracking-[-0.04em] text-[#2D1B19]">
          404
        </h1>
        <p className="mt-5 text-[18px] leading-[1.45] max-w-[460px]">
          This page does not exist. Head back to the portfolio posters.
        </p>
        <div className="mt-8 w-full max-w-[320px] rounded-[14px] border border-[#2D1B19] bg-[#3300FF] px-6 py-8 text-[#FEF8F7]">
          <span className="font-display lowercase text-3xl">page not found</span>
        </div>
        <Link
          href="/"
          className="mt-7 inline-flex items-center justify-center rounded-full border border-[#2D1B19] bg-[#FBEBFD] px-6 py-2.5 text-[15px] font-semibold text-[#2D1B19] hover:bg-[#3300FF] hover:text-[#FEF8F7] transition-colors"
        >
          Back to home
        </Link>
      </main>
    </div>
  );
}

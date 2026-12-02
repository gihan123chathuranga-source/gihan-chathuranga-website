
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-32 bg-navy text-[#EAF0FF]">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-14 md:flex-row md:items-end md:justify-between md:px-8">

        <p className="max-w-sm font-serif text-3xl leading-tight">
          Curiosity is a habit. Keep exploring.
        </p>

        <div className="flex flex-col gap-3 text-sm md:items-end">

          <p className="text-[#94A3C4]">
            © {new Date().getFullYear()} Gihan Chathuranga. All Rights Reserved.
          </p>

          <p className="text-[#94A3C4]">
            Design &amp; Developed by{" "}
            <a
              href="https://ideaweblk.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#EAF0FF] transition-colors duration-200 hover:text-white hover:underline"
            >
              Idea Web
            </a>
          </p>

          <Link
            href="/privacy-policy"
            className="text-[#94A3C4] transition-colors duration-200 hover:text-white hover:underline"
          >
            Privacy Policy
          </Link>

        </div>
      </div>
    </footer>
  );
}

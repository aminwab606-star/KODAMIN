import Link from "next/link";
import { SITE_NAME, ASSISTANT_NAME } from "@/lib/constants";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/85 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2" aria-label={SITE_NAME}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-700 font-bold text-white">
            K
          </span>
          <span className="text-lg font-bold tracking-wide text-stone-900">{SITE_NAME}</span>
        </Link>
        <ul className="flex items-center gap-5 text-sm font-medium text-stone-700">
          <li><Link href="/" className="hover:text-indigo-700">الرئيسية</Link></li>
          <li><Link href="/library" className="hover:text-indigo-700">مكتبة {SITE_NAME}</Link></li>
          <li><Link href="/assistant" className="hover:text-indigo-700">{ASSISTANT_NAME}</Link></li>
          <li><Link href="/admin" className="text-stone-400 hover:text-stone-700">الإدارة</Link></li>
        </ul>
      </nav>
    </header>
  );
}

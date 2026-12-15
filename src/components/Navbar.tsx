import Link from "next/link";
import { SITE_NAME, ASSISTANT_NAME } from "@/lib/constants";

const links = [
  { href: "/", label: "الرئيسية" },
  { href: "/library", label: "المكتبة" },
  { href: "/assistant", label: ASSISTANT_NAME },
  { href: "/admin", label: "الإدارة" },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-white/90 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-3" aria-label={SITE_NAME}>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 text-lg font-black text-white shadow-sm">K</span>
          <span className="text-xl font-black tracking-wide text-slate-950">{SITE_NAME}</span>
        </Link>
        <ul className="flex max-w-full flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold text-stone-600">
          {links.map((link) => (
            <li key={link.href}><Link href={link.href} className="transition hover:text-indigo-700">{link.label}</Link></li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

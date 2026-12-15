import type { ReactNode } from "react";

export default function Shelf({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-10">
      <h2 className="mb-4 text-xl font-bold text-stone-900">{title}</h2>
      <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {children}
      </div>
      <div className="mt-2 h-3 rounded-b-xl bg-gradient-to-b from-amber-800/30 to-amber-900/60" />
    </section>
  );
}

import Link from "next/link";
import { ASSISTANT_NAME, SITE_NAME } from "@/lib/constants";

export default function AssistantPage() {
  return (
    <section className="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
      <div className="bg-slate-950 px-8 py-12 text-center text-white">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-3xl">✦</div>
        <p className="mt-5 text-sm font-bold text-cyan-300">رفيق التعلّم</p>
        <h1 className="mt-2 text-3xl font-black">{ASSISTANT_NAME}</h1>
        <p className="mx-auto mt-4 max-w-xl leading-8 text-slate-300">مساعدك الدراسي داخل {SITE_NAME}. نعمل على تجهيز تجربة تساعدك في فهم الدروس وتنظيم المراجعة.</p>
      </div>
      <div className="p-8 text-center">
        <span className="inline-flex rounded-full bg-amber-50 px-4 py-2 text-sm font-bold text-amber-800">قيد التطوير</span>
        <p className="mt-4 text-stone-600">واجهة المحادثة والذكاء الاصطناعي لم يتم تفعيلهما بعد. يمكنك حالياً تصفح المكتبة والوصول إلى المراجع المتاحة.</p>
        <Link href="/library" className="mt-6 inline-flex rounded-xl bg-indigo-700 px-6 py-3 font-bold text-white hover:bg-indigo-800">اذهب إلى المكتبة</Link>
      </div>
    </section>
  );
}

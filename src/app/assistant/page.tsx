import { ASSISTANT_NAME } from "@/lib/constants";

export default function AssistantPage() {
  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
      <h1 className="text-2xl font-bold">{ASSISTANT_NAME}</h1>
      <p className="mt-3 text-stone-600">المساعد الذكي قيد التطوير، وسيكون متاحاً هنا قريباً.</p>
    </div>
  );
}

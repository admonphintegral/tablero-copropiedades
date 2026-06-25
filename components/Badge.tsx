import { COLOR, Tono } from "@/lib/logica";

export default function Badge({ tono, children }: { tono: Tono; children: React.ReactNode }) {
  const c = COLOR[tono];
  return (
    <span
      className={`inline-flex items-center gap-1.5 ${c.bg} ${c.text} text-xs font-medium px-2.5 py-1 rounded-md whitespace-nowrap`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`}></span>
      {children}
    </span>
  );
}

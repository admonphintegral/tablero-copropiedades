export default function Avatar({ nombre }: { nombre: string }) {
  const iniciales = (nombre || "?")
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-[11px] font-medium flex-shrink-0">
      {iniciales}
    </div>
  );
}

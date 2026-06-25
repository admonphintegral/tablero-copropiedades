import { Reporte } from "@/lib/supabase";
import { calcularSemaforo, COLOR, fmtFecha } from "@/lib/logica";
import Badge from "./Badge";
import Avatar from "./Avatar";

export default function ReportCard({
  r,
  onAbrir,
}: {
  r: Reporte;
  onAbrir: (r: Reporte) => void;
}) {
  const tono = calcularSemaforo(r);
  const borderColor =
    tono === "rojo" ? "#b91c1c" : tono === "amarillo" ? "#a16207" : "#15803d";

  return (
    <div
      onClick={() => onAbrir(r)}
      style={{ borderLeftColor: borderColor, borderLeftWidth: 3 }}
      className="bg-white border border-slate-200 rounded-xl p-3.5 cursor-pointer flex flex-col gap-2 hover:shadow-sm transition-shadow"
      role="button"
      tabIndex={0}
    >
      <div className="flex justify-between items-start gap-2">
        <p className="font-medium text-sm flex-1">{r.titulo}</p>
        <Badge tono={tono}>{COLOR[tono].label}</Badge>
      </div>
      <p className="text-xs font-medium text-slate-500">{r.copropiedad}</p>
      {r.foto_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={r.foto_url}
          alt=""
          className="w-full max-h-36 object-cover rounded-lg"
        />
      )}
      <p className="text-sm text-slate-600 line-clamp-2">{r.descripcion}</p>
      <div className="flex justify-between items-center mt-0.5">
        <div className="flex items-center gap-1.5">
          <Avatar nombre={r.coordinador} />
          <span className="text-xs text-slate-500">{r.area}</span>
        </div>
        <span className="text-xs text-slate-400">Vence {fmtFecha(r.vencimiento)}</span>
      </div>
    </div>
  );
}

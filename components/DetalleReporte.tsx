"use client";

import { useState } from "react";
import { supabase, Reporte } from "@/lib/supabase";
import { calcularSemaforo, COLOR, fmtFecha, ESTADOS } from "@/lib/logica";
import Badge from "./Badge";
import Modal from "./Modal";

export default function DetalleReporte({
  r,
  coordinadorActual,
  onActualizado,
  onCerrar,
}: {
  r: Reporte;
  coordinadorActual: string;
  onActualizado: (r: Reporte) => void;
  onCerrar: () => void;
}) {
  const [comentario, setComentario] = useState("");
  const [guardando, setGuardando] = useState(false);
  const tono = calcularSemaforo(r);

  async function actualizarEnSupabase(cambios: Partial<Reporte>) {
    setGuardando(true);
    const { data, error } = await supabase
      .from("reportes")
      .update(cambios)
      .eq("id", r.id)
      .select()
      .single();
    setGuardando(false);
    if (!error && data) onActualizado(data as Reporte);
  }

  function cambiarEstado(nuevo: string) {
    const hist = [
      ...r.historial,
      { accion: `Estado cambiado a ${nuevo}`, autor: coordinadorActual || "Coordinador", fecha: new Date().toISOString() },
    ];
    const ejecutado =
      nuevo === "Resuelto" ? new Date().toISOString() : nuevo === "Pendiente" ? null : r.ejecutado;
    actualizarEnSupabase({ estado: nuevo as Reporte["estado"], ejecutado, historial: hist });
  }

  function agregarComentario() {
    if (!comentario.trim()) return;
    const hist = [
      ...r.historial,
      { accion: comentario.trim(), autor: coordinadorActual || "Coordinador", fecha: new Date().toISOString() },
    ];
    actualizarEnSupabase({ historial: hist });
    setComentario("");
  }

  return (
    <Modal onClose={onCerrar}>
      <div className="flex justify-between items-start mb-1">
        <div>
          <h3 className="text-lg font-semibold mb-1">{r.titulo}</h3>
          <Badge tono={tono}>{COLOR[tono].label}</Badge>
        </div>
        <button onClick={onCerrar} className="border-none p-1" aria-label="Cerrar">
          ✕
        </button>
      </div>
      <p className="text-sm font-medium text-slate-500 mt-1 mb-3">{r.copropiedad}</p>
      {r.foto_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={r.foto_url}
          alt=""
          className="w-full max-h-56 object-cover rounded-lg mb-3"
        />
      )}
      <p className="text-sm text-slate-600 mb-3">{r.descripcion || "Sin descripcion adicional."}</p>
      <div className="flex gap-4 text-sm text-slate-500 mb-2 flex-wrap">
        <span>📍 {r.area}</span>
        <span>⚠️ {r.urgencia}</span>
        <span>👤 {r.coordinador}</span>
      </div>
      <div className="flex gap-4 text-sm text-slate-500 mb-4 flex-wrap">
        <span>Ingreso: {fmtFecha(r.creado)}</span>
        <span>Vence: {fmtFecha(r.vencimiento)}</span>
        {r.ejecutado && <span>Ejecutado: {fmtFecha(r.ejecutado)}</span>}
      </div>
      <div className="mb-4">
        <label className="text-xs text-slate-500 block mb-1.5">Estado</label>
        <div className="flex gap-2">
          {ESTADOS.map((e) => (
            <button
              key={e}
              onClick={() => cambiarEstado(e)}
              disabled={guardando}
              className={`flex-1 text-sm ${
                r.estado === e ? "bg-slate-100 font-medium border-slate-400" : ""
              }`}
            >
              {e}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="text-xs text-slate-500 block mb-1.5">Historial</label>
        <div className="flex flex-col gap-2 mb-3 max-h-40 overflow-y-auto">
          {r.historial
            .slice()
            .reverse()
            .map((h, i) => (
              <div
                key={i}
                className="text-xs flex justify-between border-b border-slate-100 pb-1.5"
              >
                <span>
                  <strong className="font-medium">{h.autor}:</strong> {h.accion}
                </span>
                <span className="text-slate-400 whitespace-nowrap ml-2">
                  {new Date(h.fecha).toLocaleString("es-CO", {
                    day: "2-digit",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            ))}
        </div>
        <div className="flex gap-2">
          <input
            value={comentario}
            onChange={(e) => setComentario(e.target.value)}
            placeholder="Agregar nota de seguimiento"
            className="flex-1"
            onKeyDown={(e) => e.key === "Enter" && agregarComentario()}
          />
          <button onClick={agregarComentario} className="w-20">
            Anadir
          </button>
        </div>
      </div>
    </Modal>
  );
}

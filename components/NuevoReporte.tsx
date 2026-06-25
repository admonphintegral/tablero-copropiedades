"use client";

import { useState } from "react";
import { supabase, Reporte } from "@/lib/supabase";
import { AREAS, COPROPIEDADES, URGENCIAS, DIAS_VENCIMIENTO, calcularVencimiento, fmtFecha } from "@/lib/logica";
import Modal from "./Modal";

export default function NuevoReporte({
  coordinadorActual,
  onGuardado,
  onCerrar,
}: {
  coordinadorActual: string;
  onGuardado: (r: Reporte) => void;
  onCerrar: () => void;
}) {
  const [copropiedad, setCopropiedad] = useState(COPROPIEDADES[0]);
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [area, setArea] = useState(AREAS[0]);
  const [urgencia, setUrgencia] = useState<"Baja" | "Media" | "Alta">("Media");
  const [coordinador, setCoordinador] = useState(coordinadorActual || "");
  const [archivo, setArchivo] = useState<File | null>(null);
  const [previsualizacion, setPrevisualizacion] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setArchivo(f);
    const reader = new FileReader();
    reader.onload = () => setPrevisualizacion(reader.result as string);
    reader.readAsDataURL(f);
  }

  async function guardar() {
    if (!titulo.trim() || !coordinador.trim()) {
      setError("Falta el titulo o tu nombre.");
      return;
    }
    setGuardando(true);
    setError(null);

    let fotoUrl: string | null = null;

    try {
      if (archivo) {
        const nombreArchivo = `${Date.now()}-${archivo.name.replace(/\s+/g, "_")}`;
        const { error: errorSubida } = await supabase.storage
          .from("fotos-reportes")
          .upload(nombreArchivo, archivo);
        if (errorSubida) throw errorSubida;
        const { data } = supabase.storage.from("fotos-reportes").getPublicUrl(nombreArchivo);
        fotoUrl = data.publicUrl;
      }

      const creado = new Date().toISOString();
      const nuevoReporte = {
        copropiedad,
        titulo: titulo.trim(),
        descripcion: descripcion.trim(),
        area,
        urgencia,
        coordinador: coordinador.trim(),
        foto_url: fotoUrl,
        estado: "Pendiente" as const,
        creado,
        vencimiento: calcularVencimiento(creado, urgencia),
        ejecutado: null,
        historial: [{ accion: "Reporte creado", autor: coordinador.trim(), fecha: creado }],
      };

      const { data, error: errorInsert } = await supabase
        .from("reportes")
        .insert(nuevoReporte)
        .select()
        .single();

      if (errorInsert) throw errorInsert;

      onGuardado(data as Reporte);
    } catch (e: any) {
      setError(e.message || "No se pudo guardar el reporte. Intenta de nuevo.");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Modal onClose={onCerrar}>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold m-0">Nuevo reporte</h3>
        <button onClick={onCerrar} className="border-none p-1" aria-label="Cerrar">
          ✕
        </button>
      </div>
      <div className="flex flex-col gap-3">
        <div>
          <label className="text-xs text-slate-500 block mb-1">Copropiedad</label>
          <select
            value={copropiedad}
            onChange={(e) => setCopropiedad(e.target.value)}
            className="w-full"
          >
            {COPROPIEDADES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs text-slate-500 block mb-1">Tu nombre</label>
          <input
            value={coordinador}
            onChange={(e) => setCoordinador(e.target.value)}
            placeholder="Quien reporta"
            className="w-full"
          />
        </div>
        <div>
          <label className="text-xs text-slate-500 block mb-1">Titulo</label>
          <input
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Ej: Fuga de agua en sotano 2"
            className="w-full"
          />
        </div>
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="text-xs text-slate-500 block mb-1">Area</label>
            <select value={area} onChange={(e) => setArea(e.target.value)} className="w-full">
              {AREAS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="text-xs text-slate-500 block mb-1">Urgencia</label>
            <select
              value={urgencia}
              onChange={(e) => setUrgencia(e.target.value as "Baja" | "Media" | "Alta")}
              className="w-full"
            >
              {URGENCIAS.map((u) => (
                <option key={u} value={u}>
                  {u} ({DIAS_VENCIMIENTO[u]}d)
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="text-xs text-slate-500 block mb-1">Descripcion</label>
          <textarea
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder="Detalle de la situacion"
            rows={3}
            className="w-full resize-vertical"
          />
        </div>
        <div>
          <label className="text-xs text-slate-500 block mb-1">Foto (opcional)</label>
          <input type="file" accept="image/*" onChange={handleFoto} className="w-full" />
          {previsualizacion && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previsualizacion}
              alt=""
              className="w-full max-h-40 object-cover rounded-lg mt-2"
            />
          )}
        </div>
        <p className="text-xs text-slate-400 m-0">
          Vencimiento estimado:{" "}
          {fmtFecha(calcularVencimiento(new Date().toISOString(), urgencia))}
        </p>
        {error && <p className="text-sm text-red-600 m-0">{error}</p>}
        <button
          onClick={guardar}
          disabled={guardando}
          className="mt-1 bg-indigo-600 text-white border-none font-medium disabled:opacity-60"
        >
          {guardando ? "Guardando..." : "Publicar reporte"}
        </button>
      </div>
    </Modal>
  );
}

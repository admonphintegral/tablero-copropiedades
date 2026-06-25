"use client";

import { useEffect, useState } from "react";
import { supabase, Reporte } from "@/lib/supabase";
import { COPROPIEDADES, ESTADOS, calcularSemaforo } from "@/lib/logica";
import { exportarExcel } from "@/lib/exportar";
import ReportCard from "@/components/ReportCard";
import NuevoReporte from "@/components/NuevoReporte";
import DetalleReporte from "@/components/DetalleReporte";
import PanelAlertas from "@/components/PanelAlertas";

export default function Home() {
  const [reportes, setReportes] = useState<Reporte[] | null>(null);
  const [filtroCopropiedad, setFiltroCopropiedad] = useState("Todas");
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [nuevoAbierto, setNuevoAbierto] = useState(false);
  const [alertasAbiertas, setAlertasAbiertas] = useState(false);
  const [detalle, setDetalle] = useState<Reporte | null>(null);
  const [coordinadorActual, setCoordinadorActual] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function cargar() {
    const { data, error } = await supabase
      .from("reportes")
      .select("*")
      .order("creado", { ascending: false });
    if (error) {
      setError("No se pudieron cargar los reportes.");
      setReportes([]);
    } else {
      setReportes(data as Reporte[]);
    }
  }

  useEffect(() => {
    cargar();
    // Refresca cada 60s para reflejar cambios de otros coordinadores
    const interval = setInterval(cargar, 60000);
    return () => clearInterval(interval);
  }, []);

  function agregarReporte(r: Reporte) {
    setCoordinadorActual(r.coordinador);
    setReportes((prev) => [r, ...(prev || [])]);
    setNuevoAbierto(false);
  }

  function actualizarReporte(actualizado: Reporte) {
    setDetalle(actualizado);
    setReportes((prev) =>
      (prev || []).map((r) => (r.id === actualizado.id ? actualizado : r))
    );
  }

  if (reportes === null) {
    return (
      <div className="py-16 text-center text-slate-500 text-sm">Cargando tablero...</div>
    );
  }

  const filtrados = reportes.filter((r) => {
    if (filtroCopropiedad !== "Todas" && r.copropiedad !== filtroCopropiedad) return false;
    if (filtroEstado !== "Todos" && r.estado !== filtroEstado) return false;
    return true;
  });

  const conteo = { rojo: 0, amarillo: 0, verde: 0 };
  reportes.forEach((r) => {
    conteo[calcularSemaforo(r)]++;
  });

  const orden: Record<string, number> = { rojo: 0, amarillo: 1, verde: 2 };
  const ordenados = [...filtrados].sort((a, b) => {
    const diff = orden[calcularSemaforo(a)] - orden[calcularSemaforo(b)];
    if (diff !== 0) return diff;
    return new Date(b.creado).getTime() - new Date(a.creado).getTime();
  });

  const totalAlertas = conteo.rojo + conteo.amarillo;

  return (
    <div>
      <h1 className="text-xl font-semibold mb-4">Tablero de mantenimientos</h1>

      <div className="flex justify-between items-center mb-4 flex-wrap gap-3">
        <div className="flex gap-2">
          <div className="bg-slate-100 rounded-lg px-4 py-2.5 min-w-[80px] text-center">
            <p className="text-xs text-slate-500 mb-0.5">Vencido</p>
            <p className="text-xl font-medium text-red-700">{conteo.rojo}</p>
          </div>
          <div className="bg-slate-100 rounded-lg px-4 py-2.5 min-w-[80px] text-center">
            <p className="text-xs text-slate-500 mb-0.5">Por vencer</p>
            <p className="text-xl font-medium text-amber-700">{conteo.amarillo}</p>
          </div>
          <div className="bg-slate-100 rounded-lg px-4 py-2.5 min-w-[80px] text-center">
            <p className="text-xs text-slate-500 mb-0.5">Al dia</p>
            <p className="text-xl font-medium text-green-700">{conteo.verde}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => exportarExcel(reportes)} className="flex items-center gap-1.5">
            📊 Exportar Excel
          </button>
          <button
            onClick={() => setNuevoAbierto(true)}
            className="bg-indigo-600 text-white border-none font-medium flex items-center gap-1.5"
          >
            + Nuevo reporte
          </button>
        </div>
      </div>

      {totalAlertas > 0 && (
        <div
          onClick={() => setAlertasAbiertas(true)}
          className="cursor-pointer bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5 mb-4 flex items-center justify-between gap-2"
        >
          <span className="flex items-center gap-2 text-sm text-red-700">
            🔔{" "}
            {conteo.rojo > 0 && `${conteo.rojo} vencido${conteo.rojo > 1 ? "s" : ""}`}
            {conteo.rojo > 0 && conteo.amarillo > 0 && " · "}
            {conteo.amarillo > 0 && `${conteo.amarillo} por vencer`}
          </span>
          <span className="text-xs text-red-700 font-medium whitespace-nowrap">
            Ver y notificar →
          </span>
        </div>
      )}

      <div className="flex gap-2 mb-4 flex-wrap">
        <select
          value={filtroCopropiedad}
          onChange={(e) => setFiltroCopropiedad(e.target.value)}
          className="w-auto max-w-[220px]"
        >
          <option>Todas</option>
          {COPROPIEDADES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)}
          className="w-auto"
        >
          <option>Todos</option>
          {ESTADOS.map((e) => (
            <option key={e}>{e}</option>
          ))}
        </select>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {ordenados.length === 0 ? (
        <div className="text-center py-12 text-slate-500">
          <p className="text-sm">No hay reportes con estos filtros</p>
        </div>
      ) : (
        <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
          {ordenados.map((r) => (
            <ReportCard key={r.id} r={r} onAbrir={setDetalle} />
          ))}
        </div>
      )}

      {nuevoAbierto && (
        <NuevoReporte
          coordinadorActual={coordinadorActual}
          onGuardado={agregarReporte}
          onCerrar={() => setNuevoAbierto(false)}
        />
      )}
      {detalle && (
        <DetalleReporte
          r={detalle}
          coordinadorActual={coordinadorActual}
          onActualizado={actualizarReporte}
          onCerrar={() => setDetalle(null)}
        />
      )}
      {alertasAbiertas && (
        <PanelAlertas reportes={reportes} onCerrar={() => setAlertasAbiertas(false)} />
      )}
    </div>
  );
}

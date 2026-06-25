import * as XLSX from "xlsx";
import { Reporte } from "./supabase";
import { fmtFecha } from "./logica";

export function exportarExcel(reportes: Reporte[]) {
  const filas = reportes.map((r) => ({
    Copropiedad: r.copropiedad,
    Titulo: r.titulo,
    Area: r.area,
    Urgencia: r.urgencia,
    Estado: r.estado,
    Coordinador: r.coordinador,
    "Fecha de ingreso": fmtFecha(r.creado),
    "Fecha de vencimiento": fmtFecha(r.vencimiento),
    "Fecha de ejecucion": r.ejecutado ? fmtFecha(r.ejecutado) : "",
    Descripcion: r.descripcion || "",
    "Notas en historial": r.historial.length,
  }));
  const ws = XLSX.utils.json_to_sheet(filas);
  ws["!cols"] = [
    { wch: 28 },
    { wch: 30 },
    { wch: 14 },
    { wch: 10 },
    { wch: 12 },
    { wch: 16 },
    { wch: 14 },
    { wch: 16 },
    { wch: 16 },
    { wch: 40 },
    { wch: 10 },
  ];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Reportes");
  const hoy = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `informe_mantenimientos_${hoy}.xlsx`);
}

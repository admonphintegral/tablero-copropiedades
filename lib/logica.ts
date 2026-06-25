export const COPROPIEDADES = [
  "Edificio Mall Plaza",
  "Mall Comercial Bulevar 55",
  "Mall Comercial Metro Mall",
  "Edificio San Sebastian",
  "Urbanizacion Villa Romera Campestre",
  "Conjunto Residencial Valderrobles 2",
  "Conjunto Residencial Villa Carlota PH",
  "California del Poblado",
  "Edificio Cantabria",
];

export const AREAS = [
  "Ascensores",
  "Plomeria",
  "Electricidad",
  "Zonas comunes",
  "Parqueadero",
  "Piscina",
  "Jardines",
  "Seguridad",
  "Aseo",
  "Otro",
];

export const ESTADOS = ["Pendiente", "En proceso", "Resuelto"] as const;
export const URGENCIAS = ["Baja", "Media", "Alta"] as const;

export const DIAS_VENCIMIENTO: Record<string, number> = {
  Alta: 2,
  Media: 7,
  Baja: 15,
};

export function calcularVencimiento(creadoIso: string, urgencia: string): string {
  const dias = DIAS_VENCIMIENTO[urgencia] ?? 7;
  const d = new Date(creadoIso);
  d.setDate(d.getDate() + dias);
  return d.toISOString();
}

export function diasHasta(iso: string): number {
  return (new Date(iso).getTime() - Date.now()) / 86400000;
}

export function fmtFecha(iso: string | null): string {
  if (!iso) return "-";
  return new Date(iso).toLocaleDateString("es-CO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export type Tono = "rojo" | "amarillo" | "verde";

export function calcularSemaforo(r: { estado: string; vencimiento: string }): Tono {
  if (r.estado === "Resuelto") return "verde";
  const diasRestantes = diasHasta(r.vencimiento);
  if (diasRestantes < 0) return "rojo";
  if (diasRestantes <= 2) return "amarillo";
  return "verde";
}

// Clases completas y explicitas (no construidas dinamicamente) para que
// Tailwind las detecte siempre durante el build de produccion.
export const COLOR: Record<
  Tono,
  { bg: string; text: string; dot: string; label: string }
> = {
  rojo: {
    bg: "bg-red-50",
    text: "text-red-700",
    dot: "bg-red-700",
    label: "Vencido",
  },
  amarillo: {
    bg: "bg-amber-50",
    text: "text-amber-700",
    dot: "bg-amber-700",
    label: "Por vencer",
  },
  verde: {
    bg: "bg-green-50",
    text: "text-green-700",
    dot: "bg-green-700",
    label: "Al dia",
  },
};

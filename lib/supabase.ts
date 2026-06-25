import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL as string;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseKey);

export type Reporte = {
  id: string;
  copropiedad: string;
  titulo: string;
  descripcion: string | null;
  area: string;
  urgencia: "Baja" | "Media" | "Alta";
  estado: "Pendiente" | "En proceso" | "Resuelto";
  coordinador: string;
  foto_url: string | null;
  creado: string;
  vencimiento: string;
  ejecutado: string | null;
  historial: { accion: string; autor: string; fecha: string }[];
};

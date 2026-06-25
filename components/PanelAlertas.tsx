import { Reporte } from "@/lib/supabase";
import { calcularSemaforo, fmtFecha } from "@/lib/logica";
import Modal from "./Modal";

export default function PanelAlertas({
  reportes,
  onCerrar,
}: {
  reportes: Reporte[];
  onCerrar: () => void;
}) {
  const vencidos = reportes.filter((r) => calcularSemaforo(r) === "rojo");
  const porVencer = reportes.filter((r) => calcularSemaforo(r) === "amarillo");

  function textoAlerta() {
    let txt = "Alerta de mantenimientos - tablero de copropiedades\n\n";
    if (vencidos.length) {
      txt += `VENCIDOS (${vencidos.length}):\n`;
      vencidos.forEach((r) => {
        txt += `- [${r.copropiedad}] ${r.titulo} (vencio ${fmtFecha(r.vencimiento)}, responsable: ${r.coordinador})\n`;
      });
      txt += "\n";
    }
    if (porVencer.length) {
      txt += `POR VENCER (${porVencer.length}):\n`;
      porVencer.forEach((r) => {
        txt += `- [${r.copropiedad}] ${r.titulo} (vence ${fmtFecha(r.vencimiento)}, responsable: ${r.coordinador})\n`;
      });
    }
    return txt;
  }

  function enviarCorreo() {
    const asunto = encodeURIComponent(
      `Alerta de tareas - ${vencidos.length} vencidas, ${porVencer.length} por vencer`
    );
    const cuerpo = encodeURIComponent(textoAlerta());
    window.open(`mailto:?subject=${asunto}&body=${cuerpo}`, "_blank");
  }

  function enviarWhatsapp() {
    window.open(`https://wa.me/?text=${encodeURIComponent(textoAlerta())}`, "_blank");
  }

  return (
    <Modal onClose={onCerrar}>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold m-0">Alertas de vencimiento</h3>
        <button onClick={onCerrar} className="border-none p-1" aria-label="Cerrar">
          ✕
        </button>
      </div>
      {vencidos.length === 0 && porVencer.length === 0 ? (
        <p className="text-sm text-slate-500">No hay tareas vencidas ni por vencer.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {vencidos.length > 0 && (
            <div>
              <p className="text-sm font-medium text-red-700 mb-2">
                Vencidos ({vencidos.length})
              </p>
              <div className="flex flex-col gap-1.5">
                {vencidos.map((r) => (
                  <div key={r.id} className="text-sm bg-red-50 rounded-md px-2.5 py-2">
                    <strong className="font-medium">{r.copropiedad}</strong> — {r.titulo}{" "}
                    <span className="text-slate-500">({r.coordinador})</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {porVencer.length > 0 && (
            <div>
              <p className="text-sm font-medium text-amber-700 mb-2">
                Por vencer ({porVencer.length})
              </p>
              <div className="flex flex-col gap-1.5">
                {porVencer.map((r) => (
                  <div key={r.id} className="text-sm bg-amber-50 rounded-md px-2.5 py-2">
                    <strong className="font-medium">{r.copropiedad}</strong> — {r.titulo}{" "}
                    <span className="text-slate-500">({r.coordinador})</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="flex gap-2 mt-1">
            <button onClick={enviarCorreo} className="flex-1 flex items-center justify-center gap-1.5">
              ✉️ Enviar por correo
            </button>
            <button onClick={enviarWhatsapp} className="flex-1 flex items-center justify-center gap-1.5">
              💬 Enviar por WhatsApp
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}

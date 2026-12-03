import { Correo } from "../src/Correo";
import { NombreBandeja } from "./bandejas";
import { avatar, escapar } from "./ayudas";

// En lo recibido se muestra quién lo mandó; en lo propio, a quién va
const quien = (correo: Correo, bandeja?: NombreBandeja): string => {
  const propio = bandeja === "Borradores" || bandeja === "Enviados";
  if (!propio) {
    return correo.remitente?.nombreCompleto ?? "Sin remitente";
  }
  const [primero, ...resto] = correo.destinatarios;
  const mas = resto.length > 0 ? ` +${resto.length}` : "";
  return primero ? `Para ${primero.nombreCompleto}${mas}` : "Sin destinatarios";
};

// Tarjeta de un correo: el avatar es de quien lo escribió.
// Los no leídos llevan la franja ámbar (RF-08) y los favoritos una ★
export const tarjeta = (
  correo: Correo,
  bandeja?: NombreBandeja,
  etiqueta = "",
): string => {
  const estrella = correo.favorito ? ' <span class="estrella">★</span>' : "";
  return `
    <button type="button" class="tarjeta ${correo.leido ? "" : "no-leido"}" data-id="${correo.id}">
      ${avatar(correo.remitente?.nombreCompleto ?? "?")}
      <span class="texto">
        <span class="quien">${escapar(quien(correo, bandeja))}${estrella}</span>
        <span class="asunto">${escapar(correo.asunto || "(sin asunto)")}</span>
        <span class="extracto">${escapar(correo.cuerpo.slice(0, 70))}</span>
        ${etiqueta ? `<span class="etiqueta">${etiqueta}</span>` : ""}
      </span>
    </button>`;
};

// Entre los correos dibujados, el de la tarjeta que se tocó
export const correoTocado = (
  evento: Event,
  correos: Correo[],
): Correo | undefined => {
  const elegida = (evento.target as HTMLElement).closest<HTMLElement>(
    "[data-id]",
  );
  return correos.find((correo) => String(correo.id) === elegida?.dataset.id);
};

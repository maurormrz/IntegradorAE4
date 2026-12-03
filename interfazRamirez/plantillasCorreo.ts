import { Contacto } from "../src/Contacto";
import { Correo } from "../src/Correo";
import { escapar } from "./componentes";

const nombres = (contactos: Contacto[]): string =>
  contactos.map((c) => c.nombreCompleto).join(", ") || "(sin destinatarios)";

// Una fila por correo: no leídos en negrita con punto azul, favoritos con ★
export const listaDeCorreos = (
  correos: Correo[],
  elegido?: Correo,
  columna: "De" | "Para" = "De",
): string => {
  if (correos.length === 0) {
    return `<p class="vacio">No hay correos para mostrar.</p>`;
  }
  const filas = correos.map((c) => {
    const clases = [c.leido ? "" : "no-leido", c === elegido ? "elegido" : ""];
    const quien =
      columna === "De"
        ? (c.remitente?.nombreCompleto ?? "(sin remitente)")
        : `Para: ${nombres(c.destinatarios)}`;
    return `
      <li class="${clases.join(" ")}" data-id="${c.id}">
        <span class="punto" title="${c.leido ? "Leído" : "No leído"}"></span>
        <span class="quien">${escapar(quien)}</span>
        <span class="asunto">${escapar(c.asunto || "(sin asunto)")}</span>
        <span class="estrella">${c.favorito ? "★" : ""}</span>
      </li>`;
  });
  return `<ul class="lista">${filas.join("")}</ul>`;
};

// El correo completo: de quién a quién va, su estado y los botones de acción
export const detalleDeCorreo = (c: Correo, botones: string[]): string => `
  <article class="detalle">
    <h3>${escapar(c.asunto || "(sin asunto)")}</h3>
    <dl>
      <dt>De</dt>
      <dd>${escapar(c.remitente?.toString() ?? "(sin remitente)")}</dd>
      <dt>Para</dt>
      <dd>${escapar(c.destinatarios.join(", ") || "(sin destinatarios)")}</dd>
      <dt>Estado</dt>
      <dd>${c.leido ? "Leído" : "No leído"}${c.favorito ? " · ★ Favorito" : ""}</dd>
    </dl>
    <p class="cuerpo">${escapar(c.cuerpo || "(sin contenido)")}</p>
    <div class="acciones">${botones.join("")}</div>
  </article>`;

import { Correo } from "../src/Correo";
import {
  Contexto,
  avatar,
  avisar,
  cerrarVentana,
  escapar,
  intentar,
  llenarVentana,
  ventana,
} from "./ayudas";
import { acciones, avisos, botones } from "./opcionesCorreo";
import { abrirRedactar } from "./ventanaRedactar";

const dibujar = (correo: Correo, ctx: Contexto, error: string): void => {
  const bandeja = ctx.org.ubicacion(correo);
  const de = correo.remitente;
  const para = correo.destinatarios.join(", ") || "(sin destinatarios)";
  const favorito = correo.favorito
    ? '<span class="chip">★ Favorito</span>'
    : "";
  llenarVentana(`
    <article class="leer">
      <header>
        ${avatar(de?.nombreCompleto ?? "?")}
        <div>
          <h2>${escapar(correo.asunto || "(sin asunto)")}</h2>
          <p class="suave">De ${escapar(de?.toString() ?? "(sin remitente)")}</p>
          <p class="suave">Para ${escapar(para)}</p>
        </div>
        <button type="button" class="cerrar" data-accion="cerrar" aria-label="Cerrar">✕</button>
      </header>
      <p class="chips">
        <span class="chip">${bandeja ?? "—"}</span>
        <span class="chip">${correo.leido ? "Leído" : "No leído"}</span>${favorito}
      </p>
      <div class="cuerpo">${escapar(correo.cuerpo || "(sin contenido)")}</div>
      <p class="error" role="alert">${escapar(error)}</p>
      <footer>${botones(correo, bandeja)}</footer>
    </article>`);
  ventana().onsubmit = null;
  ventana().onclick = (evento) => {
    const objetivo = (evento.target as HTMLElement).closest<HTMLElement>(
      "[data-accion]",
    );
    const accion = objetivo?.dataset.accion ?? "";
    if (accion === "cerrar") {
      return cerrarVentana();
    }
    if (accion === "editar") {
      return abrirRedactar(ctx, correo);
    }
    if (!acciones[accion]) {
      return;
    }
    const fallo = intentar(() => acciones[accion](correo, ctx));
    if (!fallo && avisos[accion]) {
      cerrarVentana();
      avisar(avisos[accion](correo, ctx));
    } else {
      dibujar(correo, ctx, fallo); // el error se ve dentro de la ventana
    }
    ctx.redibujar(); // el tablero de atrás se actualiza
  };
};

// Abre el correo en la ventana modal: abrirlo es leerlo
export const abrirCorreo = (correo: Correo, ctx: Contexto): void => {
  correo.marcarComoLeido();
  dibujar(correo, ctx, "");
  ctx.redibujar(); // su tarjeta pierde la franja de no leído
};

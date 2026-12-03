import { FiltroCompuesto } from "../src/FiltroCompuesto";
import { BANDEJAS } from "./bandejas";
import { Contexto, avisar, escapar, intentar, mostrarError } from "./ayudas";
import { armarDesde } from "./crearCarpeta";
import { formulariosDeCarpeta } from "./nuevaCarpeta";
import { correoTocado, tarjeta } from "./tarjeta";
import { abrirCorreo } from "./ventanaCorreo";

let abierta = ""; // carpeta cuyos correos se están mostrando

// Carpetas inteligentes (RF-05): no guardan correos, se evalúan al dibujar
export const mostrarCarpetas = (vista: HTMLElement, ctx: Contexto): void => {
  const { org } = ctx;
  const { filtros } = org;
  const carpetas = filtros.listar();
  const iconos = carpetas.map((carpeta) => {
    // GestorFiltros.aplicar sobre cada bandeja: cuántos correos cumplen ahora
    const cuentas = BANDEJAS.map((nombre) => {
      const cantidad = filtros.aplicar(carpeta, org.bandeja(nombre)).length;
      return `<span>${nombre} <b>${cantidad}</b></span>`;
    });
    const tipo =
      carpeta instanceof FiltroCompuesto
        ? `compuesta (${carpeta.operador})`
        : "simple";
    const clase = carpeta.nombre === abierta ? "carpeta abierta" : "carpeta";
    return `
      <button type="button" class="${clase}" data-carpeta="${escapar(carpeta.nombre)}">
        <span class="nombre">📁 ${escapar(carpeta.nombre)}</span>
        <span class="tipo">${tipo}</span>
        <span class="cuentas">${cuentas.join("")}</span>
      </button>`;
  });
  const elegida = carpetas.find((carpeta) => carpeta.nombre === abierta);
  const encontrados = elegida
    ? BANDEJAS.flatMap((nombre) =>
        filtros.aplicar(elegida, org.bandeja(nombre)),
      )
    : [];
  const tarjetas = encontrados.map((correo) => {
    const bandeja = org.ubicacion(correo);
    return tarjeta(correo, bandeja, `en ${bandeja}`);
  });
  const resultado = elegida
    ? `<h2>Correos en "${escapar(elegida.nombre)}"</h2>
       <div class="rejilla">${tarjetas.join("") || '<p class="vacia">Ningún correo cumple esta carpeta.</p>'}</div>`
    : "";
  vista.innerHTML = `
    <section class="seccion">
      <h1>Carpetas inteligentes <span class="suave">${carpetas.length} de 5</span></h1>
      <div class="progreso"><span style="width: ${carpetas.length * 20}%"></span></div>
      <p class="suave">Se calculan en el momento: si leés o marcás un correo, los números cambian.</p>
      <div class="carpetas">${iconos.join("") || '<p class="vacia">Todavía no hay carpetas.</p>'}</div>
      ${resultado}
      ${formulariosDeCarpeta(ctx)}
    </section>`;

  vista.onclick = (evento) => {
    const objetivo = evento.target as HTMLElement;
    const nombre =
      objetivo.closest<HTMLElement>("[data-carpeta]")?.dataset.carpeta;
    if (nombre !== undefined) {
      abierta = abierta === nombre ? "" : nombre;
      return ctx.redibujar();
    }
    const correo = correoTocado(evento, encontrados);
    if (correo) {
      abrirCorreo(correo, ctx);
    }
  };
  // GestorFiltros.registrar controla el límite de 5 y los nombres repetidos
  vista.onsubmit = (evento) => {
    evento.preventDefault();
    const form = evento.target as HTMLFormElement;
    const armar = armarDesde[form.dataset.tipo ?? ""];
    const fallo = intentar(() => filtros.registrar(armar(form, ctx)));
    if (fallo) {
      return mostrarError(form, fallo);
    }
    avisar("Carpeta creada");
    ctx.redibujar();
  };
};

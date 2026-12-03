import { esNoLeido } from "../src/Predicados";
import { BANDEJAS } from "./bandejas";
import { Contexto, escapar } from "./ayudas";
import { correoTocado, tarjeta } from "./tarjeta";
import { abrirCorreo } from "./ventanaCorreo";

// Lo que se recuerda del tablero entre un dibujo y otro
let busqueda = "";
let soloNoLeidos = false;

// Cada columna se calcula en el momento con las operaciones de la cuenta
const dibujarColumnas = (ctx: Contexto): void => {
  const { org } = ctx;
  const texto = busqueda.trim();
  const columnas = BANDEJAS.map((nombre) => {
    // RF-04: la búsqueda es en la Entrada, con buscarEnEntrada
    const buscando = nombre === "Entrada" && texto !== "";
    const todos = buscando
      ? org.cuenta.buscarEnEntrada(texto)
      : org.bandeja(nombre);
    // RF-08: solo los no leídos, con filter y el predicado esNoLeido
    const correos = soloNoLeidos
      ? org.estadisticas.filtrarCorreos(todos, esNoLeido())
      : todos;
    const sinLeer = org.estadisticas.contarNoLeidos(org.bandeja(nombre));
    const nuevos =
      sinLeer > 0 ? `<span class="nuevos">${sinLeer} sin leer</span>` : "";
    const aviso = buscando
      ? `<p class="suave">Resultados para "${escapar(texto)}"</p>`
      : "";
    const tarjetas = correos.map((correo) => tarjeta(correo, nombre));
    return `
      <section class="columna" data-bandeja="${nombre}">
        <h2>${nombre} <span class="contador">${correos.length}</span>${nuevos}</h2>
        ${aviso}
        ${tarjetas.join("") || '<p class="vacia">No hay correos</p>'}
      </section>`;
  });
  document.querySelector("#tablero")!.innerHTML = columnas.join("");
};

// Tablero: las cuatro bandejas a la vez, como columnas (RF-06)
export const mostrarBandejas = (vista: HTMLElement, ctx: Contexto): void => {
  const marcada = soloNoLeidos ? "checked" : "";
  vista.innerHTML = `
    <div class="herramientas">
      <input id="buscador" type="search" placeholder="🔎 Buscar en Entrada…" value="${escapar(busqueda)}" />
      <label class="interruptor">
        <input id="solo-no-leidos" type="checkbox" ${marcada} /> Solo no leídos
      </label>
    </div>
    <div class="tablero" id="tablero"></div>`;
  dibujarColumnas(ctx);

  // Búsqueda en vivo: solo se redibujan las columnas (el buscador no pierde el foco)
  vista.oninput = (evento) => {
    const campo = evento.target as HTMLInputElement;
    if (campo.id === "buscador") {
      busqueda = campo.value;
    } else {
      soloNoLeidos = campo.checked;
    }
    dibujarColumnas(ctx);
  };
  vista.onclick = (evento) => {
    const todos = BANDEJAS.flatMap((nombre) => ctx.org.bandeja(nombre));
    const correo = correoTocado(evento, todos);
    if (correo) {
      abrirCorreo(correo, ctx);
    }
  };
};

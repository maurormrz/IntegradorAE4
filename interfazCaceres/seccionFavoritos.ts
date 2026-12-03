import { Correo } from "../src/Correo";
import { Favoritos } from "../src/adicionales/Favoritos";
import { PredicadoCorreo, and, esNoLeido } from "../src/Predicados";
import { Contexto, escapar } from "./ayudas";
import { correoTocado, tarjeta } from "./tarjeta";
import { abrirCorreo } from "./ventanaCorreo";

let encendidos: string[] = []; // condiciones elegidas en los chips

// Vista especial de favoritos (RF-09), hecha con la clase Favoritos.
// Cada chip es una condición; las encendidas se combinan con and().
export const mostrarFavoritos = (vista: HTMLElement, ctx: Contexto): void => {
  const { org } = ctx;
  const favoritos = new Favoritos(org.cuenta);
  const chips: [string, PredicadoCorreo][] = [
    ["Sin leer", esNoLeido()],
    ...org.filtros
      .listar()
      .map((carpeta): [string, PredicadoCorreo] => [
        carpeta.nombre,
        (correo: Correo) => carpeta.coincide(correo),
      ]),
  ];
  // Si se cambió de usuario, se olvidan las carpetas que ya no existen
  encendidos = encendidos.filter((n) => chips.some(([nombre]) => nombre === n));
  const condiciones = chips
    .filter(([nombre]) => encendidos.includes(nombre))
    .map(([, predicado]) => predicado);
  const lista =
    condiciones.length > 0
      ? favoritos.filtrar(and(...condiciones))
      : favoritos.listar();

  const botones = chips.map(([nombre]) => {
    const clase = encendidos.includes(nombre) ? "chip encendido" : "chip";
    return `<button type="button" class="${clase}" data-chip="${escapar(nombre)}">${escapar(nombre)}</button>`;
  });
  const tarjetas = lista.map((correo) => {
    const bandeja = org.ubicacion(correo);
    return tarjeta(correo, bandeja, `en ${bandeja}`);
  });
  vista.innerHTML = `
    <section class="seccion">
      <h1>★ Favoritos <span class="suave">${lista.length} de ${favoritos.listar().length}</span></h1>
      <p class="suave">Siguen en su bandeja; acá se ven juntos. Encendé condiciones para combinarlas.</p>
      <div class="chips">${botones.join("")}</div>
      <div class="rejilla">${tarjetas.join("") || '<p class="vacia">No hay favoritos que cumplan todo eso.</p>'}</div>
    </section>`;

  vista.onclick = (evento) => {
    const objetivo = evento.target as HTMLElement;
    const chip = objetivo.closest<HTMLElement>("[data-chip]")?.dataset.chip;
    if (chip) {
      encendidos = encendidos.includes(chip)
        ? encendidos.filter((nombre) => nombre !== chip)
        : [...encendidos, chip];
      return ctx.redibujar();
    }
    const correo = correoTocado(evento, lista);
    if (correo) {
      abrirCorreo(correo, ctx);
    }
  };
};

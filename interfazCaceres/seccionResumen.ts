import { Favoritos } from "../src/adicionales/Favoritos";
import { BANDEJAS } from "./bandejas";
import { Contexto, escapar } from "./ayudas";

// Resumen (RF-10): indicadores y barras, calculados en el momento
export const mostrarResumen = (vista: HTMLElement, ctx: Contexto): void => {
  const { org } = ctx;
  const { estadisticas } = org;
  const cantidades = BANDEJAS.map((nombre) => org.bandeja(nombre).length);
  const mayor = Math.max(1, ...cantidades); // la bandeja más llena es el 100 %
  const ancho = (cantidad: number) => `${(cantidad / mayor) * 100}%`;

  const medidas = BANDEJAS.map((nombre) => {
    const correos = org.bandeja(nombre);
    const sinLeer = estadisticas.contarNoLeidos(correos); // reduce
    const asuntos = estadisticas.obtenerAsuntos(correos); // map
    const items = asuntos.map((asunto) => `<li>${escapar(asunto)}</li>`);
    return `
      <div class="medida">
        <span class="nombre">${nombre}</span>
        <div class="medidor">
          <span class="total" style="width: ${ancho(correos.length)}"></span>
          <span class="sin-leer" style="width: ${ancho(sinLeer)}"></span>
        </div>
        <span class="suave">${correos.length} correo(s) · ${sinLeer} sin leer</span>
        <details><summary>Asuntos</summary><ul>${items.join("") || "<li>—</li>"}</ul></details>
      </div>`;
  });
  const indicadores: [string, string][] = [
    [
      "Sin leer en Entrada",
      `${estadisticas.contarNoLeidos(org.bandeja("Entrada"))}`,
    ],
    ["Favoritos", `${new Favoritos(org.cuenta).listar().length}`], // filter
    ["Borradores", `${org.bandeja("Borradores").length}`],
    ["Carpetas", `${org.filtros.listar().length} de 5`],
  ];
  const nombre = org.cuenta.propietario.nombreCompleto;
  vista.innerHTML = `
    <section class="seccion">
      <h1>Resumen <span class="suave">de ${escapar(nombre)}</span></h1>
      <div class="indicadores">
        ${indicadores.map(([texto, valor]) => `<div class="indicador"><b>${valor}</b><span>${texto}</span></div>`).join("")}
      </div>
      <div class="panel">${medidas.join("")}</div>
      <p class="suave">Turquesa: total de la bandeja. Ámbar: los que faltan leer.
        Asuntos con map (obtenerAsuntos), no leídos con reduce (contarNoLeidos),
        favoritos con filter (Favoritos.listar).</p>
    </section>`;
};

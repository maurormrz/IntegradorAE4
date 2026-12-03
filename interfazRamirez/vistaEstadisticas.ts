import { App, COLECCIONES, escapar } from "./componentes";

// RF-10: información resumida, calculada en el momento con map y reduce
export const mostrarEstadisticas = (
  contenedor: HTMLElement,
  app: App,
): void => {
  const { sesion } = app;
  const { estadisticas } = sesion;
  const filas = COLECCIONES.map((nombre) => {
    const correos = sesion.coleccion(nombre);
    const asuntos = estadisticas.obtenerAsuntos(correos); // map
    const noLeidos = estadisticas.contarNoLeidos(correos); // reduce
    return `
      <tr>
        <th>${nombre}</th>
        <td>${correos.length}</td>
        <td>${noLeidos}</td>
        <td>${asuntos.map(escapar).join("<br />") || "—"}</td>
      </tr>`;
  }).join("");
  const nombre = sesion.usuario.cuenta.propietario.nombreCompleto;
  contenedor.innerHTML = `
    <h2>Estadísticas <span class="ayuda">de ${escapar(nombre)}</span></h2>
    <p class="ayuda">
      Asuntos con <code>map</code> (obtenerAsuntos) · No leídos con
      <code>reduce</code> (contarNoLeidos) · Favoritos con <code>filter</code>
      (obtenerFavoritos)
    </p>
    <table class="tabla">
      <thead>
        <tr><th>Colección</th><th>Correos</th><th>No leídos</th><th>Asuntos</th></tr>
      </thead>
      <tbody>${filas}</tbody>
    </table>`;
};

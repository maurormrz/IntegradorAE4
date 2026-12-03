import { FiltroCompuesto } from "../src/FiltroCompuesto";
import { NombreColeccion } from "./Sesion";
import {
  App,
  COLECCIONES,
  campo,
  ejecutar,
  escapar,
  mostrarMensaje,
  opciones,
} from "./componentes";
import { armarDesde } from "./armadoresFiltros";
import { formulariosDeFiltros } from "./formulariosFiltros";
import { listaDeCorreos } from "./plantillasCorreo";

// Filtros dinámicos (RF-05): los registrados, aplicarlos y crear nuevos
export const mostrarFiltros = (contenedor: HTMLElement, app: App): void => {
  const { sesion, estado } = app;
  const { filtros } = sesion.usuario;
  const registrados = filtros.listar();
  const aplicado = registrados.find((f) => f.nombre === estado.filtroAplicado);
  // El filtro no guarda correos: se evalúa ahora sobre la colección elegida
  const resultado = aplicado
    ? filtros.aplicar(aplicado, sesion.coleccion(estado.coleccionFiltro))
    : [];
  const etiquetas = registrados
    .map((f) => {
      const tipo =
        f instanceof FiltroCompuesto ? `compuesto ${f.operador}` : "simple";
      return `<li>${escapar(f.nombre)} <span class="ayuda">${tipo}</span></li>`;
    })
    .join("");
  const nombres = registrados.map((f) => f.nombre);
  const titulo = aplicado
    ? `${resultado.length} correo(s) de ${estado.coleccionFiltro} cumplen "${escapar(aplicado.nombre)}"`
    : "";
  contenedor.innerHTML = `
    <h2>Filtros <span class="ayuda">${registrados.length} de 5 registrados</span></h2>
    <section class="tarjeta">
      <h3>Filtros registrados</h3>
      <ul class="etiquetas">${etiquetas || "<li>Todavía no hay filtros.</li>"}</ul>
      <form id="form-aplicar" class="en-linea">
        <label>Filtro <select name="filtro">${opciones(nombres, estado.filtroAplicado)}</select></label>
        <label>Sobre <select name="coleccion">${opciones(COLECCIONES, estado.coleccionFiltro)}</select></label>
        <button type="submit" class="principal">Aplicar</button>
      </form>
      ${aplicado ? `<p class="ayuda">${titulo}</p>${listaDeCorreos(resultado)}` : ""}
    </section>
    ${formulariosDeFiltros(app)}`;

  contenedor.onsubmit = (evento) => {
    evento.preventDefault();
    const form = evento.target as HTMLFormElement;
    if (form.id === "form-aplicar") {
      estado.filtroAplicado = campo(form, "filtro");
      estado.coleccionFiltro = campo(form, "coleccion") as NombreColeccion;
      if (estado.filtroAplicado === "") {
        mostrarMensaje("Primero registrá un filtro", "error");
      }
      app.refrescar();
      return;
    }
    // Cada formulario arma el filtro; GestorFiltros controla el límite de 5
    const registrar = () => filtros.registrar(armarDesde[form.id](form, app));
    if (ejecutar(registrar, "Filtro registrado", "No se pudo registrar")) {
      app.refrescar();
    }
  };
};

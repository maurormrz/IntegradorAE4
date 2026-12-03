import { Correo } from "../src/Correo";
import { esNoLeido } from "../src/Predicados";
import { NombreColeccion } from "./Sesion";
import { acciones, botonesPara } from "./accionesCorreo";
import { App, escapar } from "./componentes";
import { detalleDeCorreo, listaDeCorreos } from "./plantillasCorreo";

// Lista a la izquierda y, a la derecha, el detalle del correo elegido
const dibujarPanel = (
  contenedor: HTMLElement,
  app: App,
  correos: Correo[],
  nombre: NombreColeccion,
  encabezado: string,
): void => {
  const visible = correos.find((c) => c === app.estado.elegido);
  const propios = nombre === "Enviados" || nombre === "Borradores";
  const detalle = visible
    ? detalleDeCorreo(visible, botonesPara(visible, nombre))
    : `<p class="vacio">Elegí un correo para verlo.</p>`;
  contenedor.innerHTML = `${encabezado}
    <div class="panel">
      ${listaDeCorreos(correos, visible, propios ? "Para" : "De")}
      <div>${detalle}</div>
    </div>`;

  contenedor.onclick = (evento) => {
    const objetivo = evento.target as HTMLElement;
    const fila = objetivo.closest<HTMLElement>("li[data-id]");
    const accion =
      objetivo.closest<HTMLElement>("[data-accion]")?.dataset.accion;
    if (fila) {
      app.estado.elegido = correos.find(
        (c) => String(c.id) === fila.dataset.id,
      );
      app.estado.elegido?.marcarComoLeido(); // abrir un correo es leerlo
    } else if (accion === "solo-no-leidos") {
      app.estado.soloNoLeidos = !app.estado.soloNoLeidos;
    } else if (accion && visible) {
      acciones[accion](visible, app);
    } else {
      return;
    }
    app.refrescar();
  };
};

export const mostrarBandeja = (contenedor: HTMLElement, app: App): void => {
  const { sesion, estado } = app;
  const nombre = estado.pantalla as NombreColeccion;
  const todos = sesion.coleccion(nombre);
  // RF-08: los no leídos de una bandeja, con filter y un predicado existente
  const correos = estado.soloNoLeidos
    ? sesion.estadisticas.filtrarCorreos(todos, esNoLeido())
    : todos;
  const noLeidos = sesion.estadisticas.contarNoLeidos(todos);
  const marcada = estado.soloNoLeidos ? "checked" : "";
  const encabezado = `
    <div class="titulo">
      <h2>${nombre}</h2>
      <span class="ayuda">${todos.length} correo(s) · ${noLeidos} sin leer</span>
      <label class="casilla">
        <input type="checkbox" data-accion="solo-no-leidos" ${marcada} /> Solo no leídos
      </label>
    </div>`;
  dibujarPanel(contenedor, app, correos, nombre, encabezado);
};

// RF-04: búsqueda en la Entrada con la operación de la cuenta
export const mostrarBusqueda = (contenedor: HTMLElement, app: App): void => {
  const { busqueda } = app.estado;
  const encontrados = app.sesion.usuario.cuenta.buscarEnEntrada(busqueda);
  const encabezado = `
    <div class="titulo">
      <h2>Búsqueda en Entrada</h2>
      <span class="ayuda">"${escapar(busqueda)}": ${encontrados.length} resultado(s)</span>
    </div>`;
  dibujarPanel(contenedor, app, encontrados, "Entrada", encabezado);
};

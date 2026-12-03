import { cargarDatosDeEjemplo } from "./datosDeEjemplo";
import { Sesion } from "./Sesion";
import { App, Pantalla, campo } from "./componentes";
import { dibujarMenu, dibujarUsuarios } from "./marco";
import { mostrarBandeja, mostrarBusqueda } from "./vistaBandejas";
import { mostrarContactos } from "./vistaContactos";
import { mostrarEstadisticas } from "./vistaEstadisticas";
import { mostrarFiltros } from "./vistaFiltros";
import { mostrarGrupos } from "./vistaGrupos";
import { mostrarRedactar } from "./vistaRedactar";
import { mostrarUsuarios } from "./vistaUsuarios";

const sesion = new Sesion();
cargarDatosDeEjemplo(sesion);

const contenido = document.querySelector<HTMLElement>("#contenido")!;
const menu = document.querySelector<HTMLElement>("#menu")!;
const selectorUsuario = document.querySelector<HTMLSelectElement>("#usuario")!;
const formBuscar = document.querySelector<HTMLFormElement>("#buscar")!;
const botonNuevoUsuario =
  document.querySelector<HTMLElement>("#nuevo-usuario")!;

// Qué función dibuja cada pantalla
const vistas: Record<Pantalla, (contenedor: HTMLElement, app: App) => void> = {
  Entrada: mostrarBandeja,
  Enviados: mostrarBandeja,
  Borradores: mostrarBandeja,
  Eliminados: mostrarBandeja,
  Favoritos: mostrarBandeja,
  Busqueda: mostrarBusqueda,
  Redactar: mostrarRedactar,
  Filtros: mostrarFiltros,
  Contactos: mostrarContactos,
  Grupos: mostrarGrupos,
  Estadisticas: mostrarEstadisticas,
  Usuarios: mostrarUsuarios,
};

const app: App = {
  sesion,
  estado: {
    pantalla: "Entrada",
    soloNoLeidos: false,
    busqueda: "",
    filtroAplicado: "",
    coleccionFiltro: "Entrada",
  },
  // Cambia de pantalla y olvida lo elegido en la anterior
  ir(pantalla, cambios = {}) {
    const olvidar = { elegido: undefined, borrador: undefined };
    Object.assign(app.estado, { pantalla, contactoEnEdicion: undefined });
    Object.assign(app.estado, olvidar, cambios); // cambios pisa lo anterior
    app.refrescar();
  },
  // Vuelve a dibujar con los datos actuales: la vista no guarda correos
  refrescar() {
    dibujarUsuarios(selectorUsuario, app);
    dibujarMenu(menu, app);
    // Cada pantalla pone sus manejadores: se borran los de la anterior
    contenido.onclick = null;
    contenido.onsubmit = null;
    vistas[app.estado.pantalla](contenido, app);
  },
};

menu.onclick = (evento) => {
  const elegido = (evento.target as HTMLElement).closest<HTMLElement>(
    "[data-pantalla]",
  );
  if (elegido) {
    app.ir(elegido.dataset.pantalla as Pantalla);
  }
};
selectorUsuario.onchange = () => {
  sesion.cambiarUsuario(selectorUsuario.value);
  app.ir("Entrada");
};
formBuscar.onsubmit = (evento) => {
  evento.preventDefault();
  app.ir("Busqueda", { busqueda: campo(formBuscar, "texto") });
};
botonNuevoUsuario.onclick = () => app.ir("Usuarios");

app.refrescar();

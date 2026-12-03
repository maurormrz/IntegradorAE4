import { Organizacion } from "./Organizacion";
import { Contexto, avatar, cerrarVentana, escapar } from "./ayudas";
import { cargarEjemplo } from "./ejemplo";
import { mostrarBandejas } from "./seccionBandejas";
import { mostrarCarpetas } from "./seccionCarpetas";
import { mostrarDirectorio } from "./seccionDirectorio";
import { mostrarFavoritos } from "./seccionFavoritos";
import { mostrarIngreso } from "./seccionIngreso";
import { mostrarListas } from "./seccionListas";
import { mostrarResumen } from "./seccionResumen";
import { abrirRedactar } from "./ventanaRedactar";

const org = new Organizacion();
cargarEjemplo(org);

const vista = document.querySelector<HTMLElement>("#vista")!;
const perfil = document.querySelector<HTMLElement>("#perfil")!;
const botonRedactar = document.querySelector<HTMLElement>("#redactar")!;

// Cada ruta de la URL (#/...) dibuja una sección
const rutas: Record<string, (vista: HTMLElement, ctx: Contexto) => void> = {
  "#/ingresar": mostrarIngreso,
  "#/bandejas": mostrarBandejas,
  "#/favoritos": mostrarFavoritos,
  "#/carpetas": mostrarCarpetas,
  "#/directorio": mostrarDirectorio,
  "#/listas": mostrarListas,
  "#/resumen": mostrarResumen,
};

// Sin usuario solo se puede ingresar; una ruta desconocida lleva al tablero
const rutaPermitida = (): string => {
  if (!org.hayUsuario()) {
    return "#/ingresar";
  }
  return rutas[location.hash] ? location.hash : "#/bandejas";
};

// Pestaña marcada, usuario en la barra y botón "+" solo si hay usuario
const dibujarCabecera = (ruta: string): void => {
  document.querySelectorAll(".pestanas a").forEach((enlace) => {
    enlace.classList.toggle("activa", enlace.getAttribute("href") === ruta);
  });
  const hayUsuario = org.hayUsuario();
  document.body.classList.toggle("sin-usuario", !hayUsuario);
  botonRedactar.hidden = !hayUsuario || ruta === "#/ingresar";
  const nombre = hayUsuario ? org.cuenta.propietario.nombreCompleto : "";
  perfil.innerHTML = hayUsuario
    ? `${avatar(nombre)} ${escapar(nombre)}`
    : "Ingresar";
};

const ctx: Contexto = {
  org,
  // Dibuja la sección de la URL con los datos actuales
  redibujar() {
    const ruta = rutaPermitida();
    if (ruta !== location.hash) {
      location.hash = ruta; // dispara hashchange, que vuelve a dibujar
      return;
    }
    dibujarCabecera(ruta);
    // Cada sección pone sus manejadores: se borran los de la anterior
    vista.onclick = null;
    vista.onsubmit = null;
    vista.oninput = null;
    rutas[ruta](vista, ctx);
  },
};

// Al cambiar la URL (pestañas o botón Atrás) se cierra la ventana y se redibuja
window.onhashchange = () => {
  cerrarVentana();
  ctx.redibujar();
};
botonRedactar.onclick = () => abrirRedactar(ctx);
ctx.redibujar();

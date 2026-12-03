import { Correo } from "../src/Correo";
import { NombreColeccion, Sesion } from "./Sesion";

export const COLECCIONES: NombreColeccion[] = [
  "Entrada",
  "Enviados",
  "Borradores",
  "Eliminados",
  "Favoritos",
];

export type Pantalla =
  | NombreColeccion
  | "Busqueda"
  | "Redactar"
  | "Filtros"
  | "Contactos"
  | "Grupos"
  | "Estadisticas"
  | "Usuarios";

// Lo que la interfaz recuerda entre un dibujo y el siguiente
export interface Estado {
  pantalla: Pantalla;
  elegido?: Correo; // correo abierto en el detalle
  soloNoLeidos: boolean;
  busqueda: string;
  borrador?: Correo; // borrador que se está editando
  filtroAplicado: string;
  coleccionFiltro: NombreColeccion;
  contactoEnEdicion?: string; // email del contacto que se modifica
}

// Lo que recibe cada vista: la sesión, el estado y cómo navegar
export interface App {
  readonly sesion: Sesion;
  readonly estado: Estado;
  ir(pantalla: Pantalla, cambios?: Partial<Estado>): void;
  refrescar(): void;
}

// Evita que un asunto o un nombre se interprete como HTML
export const escapar = (texto: string): string =>
  texto.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const boton = (accion: string, texto: string, valor = ""): string =>
  `<button type="button" data-accion="${accion}" data-valor="${escapar(valor)}">${texto}</button>`;

export const opciones = (valores: string[], elegido = ""): string =>
  valores
    .map((v) => {
      const marca = v === elegido ? "selected" : "";
      return `<option value="${escapar(v)}" ${marca}>${escapar(v)}</option>`;
    })
    .join("");

// Lee un campo de un formulario, sin espacios en los extremos
export const campo = (form: HTMLFormElement, nombre: string): string =>
  String(new FormData(form).get(nombre) ?? "").trim();

let temporizador: number | undefined;

// Cartel verde (éxito) o rojo (error) que se oculta solo
export const mostrarMensaje = (texto: string, tipo: "exito" | "error") => {
  const cartel = document.querySelector<HTMLElement>("#mensaje")!;
  cartel.textContent = texto;
  cartel.className = `mensaje ${tipo}`;
  cartel.hidden = false;
  clearTimeout(temporizador);
  temporizador = setTimeout(() => (cartel.hidden = true), 5000);
};

// Ejecuta una operación del dominio: si falla, muestra su mensaje de error
export const ejecutar = (
  accion: () => void,
  exito: string,
  contexto: string,
): boolean => {
  try {
    accion();
    mostrarMensaje(exito, "exito");
    return true;
  } catch (error) {
    const detalle = error instanceof Error ? error.message : String(error);
    mostrarMensaje(`${contexto}: ${detalle}`, "error");
    return false;
  }
};

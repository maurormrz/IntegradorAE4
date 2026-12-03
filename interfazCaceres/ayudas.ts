import { Organizacion } from "./Organizacion";

// Lo que recibe cada sección: la organización y cómo volver a dibujar
export interface Contexto {
  readonly org: Organizacion;
  redibujar(): void;
}

// Evita que un texto escrito por el usuario se interprete como HTML
export const escapar = (texto: string): string =>
  texto.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// Círculo con las iniciales: "Ana Pérez" -> "AP"
export const avatar = (nombre: string): string => {
  const iniciales = nombre
    .split(" ")
    .filter((parte) => parte !== "")
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join("");
  return `<span class="avatar">${escapar(iniciales)}</span>`;
};

export const opciones = (valores: string[]): string =>
  valores
    .map((v) => `<option value="${escapar(v)}">${escapar(v)}</option>`)
    .join("");

// Lee un campo de un formulario, sin espacios en los extremos
export const leer = (form: HTMLFormElement, nombre: string): string =>
  String(new FormData(form).get(nombre) ?? "").trim();

// Ejecuta una operación del dominio: devuelve su mensaje de error, o "" si salió bien
export const intentar = (accion: () => void): string => {
  try {
    accion();
    return "";
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
};

// El error se muestra debajo del formulario que falló, sin borrar lo escrito
export const mostrarError = (form: HTMLFormElement, mensaje: string): void => {
  form.querySelector(".error")!.textContent = mensaje;
};

let temporizador: number | undefined;

// Aviso de que algo salió bien, arriba al centro; se va solo
export const avisar = (texto: string): void => {
  const aviso = document.querySelector<HTMLElement>("#aviso")!;
  aviso.textContent = texto;
  aviso.hidden = false;
  clearTimeout(temporizador);
  temporizador = setTimeout(() => (aviso.hidden = true), 4000);
};

// La ventana modal donde se lee y se redacta
export const ventana = (): HTMLDialogElement =>
  document.querySelector<HTMLDialogElement>("#ventana")!;

export const llenarVentana = (html: string): void => {
  ventana().innerHTML = html;
  if (!ventana().open) {
    ventana().showModal();
  }
};

export const cerrarVentana = (): void => ventana().close();

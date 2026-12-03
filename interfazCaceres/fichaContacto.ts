import { Contacto } from "../src/Contacto";
import { avatar, escapar } from "./ayudas";

// Tarjeta de un contacto del directorio, con su marca "con / sin cuenta"
export const ficha = (
  c: Contacto,
  conCuenta: boolean,
  resaltado: boolean,
): string => `
  <article class="contacto ${resaltado ? "resaltado" : ""}">
    ${avatar(c.nombreCompleto)}
    <div class="datos">
      <span class="nombre">${escapar(c.nombreCompleto)}</span>
      <span class="suave">${escapar(c.email)}</span>
      <span class="pildora ${conCuenta ? "con" : "sin"}">${conCuenta ? "con cuenta" : "sin cuenta"}</span>
    </div>
    <div class="acciones">
      <button type="button" data-accion="editar" data-email="${escapar(c.email)}">Editar</button>
      <button type="button" data-accion="quitar" data-email="${escapar(c.email)}">Quitar</button>
    </div>
  </article>`;

// La misma tarjeta convertida en formulario para editar el contacto
export const edicion = (c: Contacto): string => `
  <form class="contacto editando" data-tipo="modificar">
    <input name="nombre" value="${escapar(c.nombreCompleto)}" />
    <input name="email" value="${escapar(c.email)}" />
    <button type="submit" class="principal">Guardar</button>
    <button type="button" data-accion="cancelar">Cancelar</button>
    <p class="error" role="alert"></p>
  </form>`;

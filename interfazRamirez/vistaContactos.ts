import { Contacto } from "../src/Contacto";
import {
  App,
  boton,
  campo,
  ejecutar,
  escapar,
  mostrarMensaje,
} from "./componentes";

// Agenda del usuario actual (RF-03): agregar, consultar, modificar y eliminar
export const mostrarContactos = (contenedor: HTMLElement, app: App): void => {
  const { agenda } = app.sesion.usuario;
  const email = app.estado.contactoEnEdicion;
  const enEdicion = email ? agenda.consultar(email) : undefined;
  const filas = agenda
    .listar()
    .map(
      (c) => `
      <tr class="${c === enEdicion ? "elegido" : ""}">
        <td>${escapar(c.nombreCompleto)}</td>
        <td>${escapar(c.email)}</td>
        <td class="botones">
          ${boton("modificar", "Modificar", c.email)}${boton("eliminar", "Eliminar", c.email)}
        </td>
      </tr>`,
    )
    .join("");
  const vacia = `<tr><td colspan="3" class="vacio">La agenda está vacía.</td></tr>`;
  contenedor.innerHTML = `
    <h2>Contactos <span class="ayuda">${agenda.listar().length} en tu agenda</span></h2>
    <section class="tarjeta">
      <h3>${enEdicion ? `Modificar a ${escapar(enEdicion.nombreCompleto)}` : "Agregar un contacto"}</h3>
      <form id="form-contacto" class="en-linea">
        <label>Nombre completo <input name="nombre" value="${escapar(enEdicion?.nombreCompleto ?? "")}" /></label>
        <label>Email <input name="email" value="${escapar(enEdicion?.email ?? "")}" /></label>
        <button type="submit" class="principal">${enEdicion ? "Guardar cambios" : "Agregar"}</button>
        ${enEdicion ? boton("cancelar", "Cancelar") : ""}
      </form>
    </section>
    <section class="tarjeta">
      <h3>Consultar por email</h3>
      <form id="form-consultar" class="en-linea">
        <input name="email" placeholder="luis@gmail.com" />
        <button type="submit">Consultar</button>
      </form>
    </section>
    <table class="tabla">
      <thead><tr><th>Nombre</th><th>Email</th><th></th></tr></thead>
      <tbody>${filas || vacia}</tbody>
    </table>`;

  contenedor.onclick = (evento) => {
    const elegido = (evento.target as HTMLElement).closest<HTMLElement>(
      "[data-accion]",
    );
    const valor = elegido?.dataset.valor ?? "";
    const accion = elegido?.dataset.accion;
    if (accion === "modificar") {
      app.ir("Contactos", { contactoEnEdicion: valor });
    } else if (accion === "cancelar") {
      app.ir("Contactos");
    } else if (accion === "eliminar") {
      const eliminar = () => agenda.eliminar(valor);
      const aviso = "Contacto eliminado (sus correos se conservan)";
      if (ejecutar(eliminar, aviso, "No se pudo eliminar")) {
        app.ir("Contactos");
      }
    }
  };

  contenedor.onsubmit = (evento) => {
    evento.preventDefault();
    const form = evento.target as HTMLFormElement;
    const email = campo(form, "email");
    if (form.id === "form-consultar") {
      const contacto = agenda.consultar(email);
      if (!contacto) {
        mostrarMensaje(
          `No hay ningún contacto con el email "${email}"`,
          "error",
        );
        return;
      }
      mostrarMensaje(`Encontrado: ${contacto}`, "exito");
      app.ir("Contactos", { contactoEnEdicion: contacto.email });
      return;
    }
    const nombre = campo(form, "nombre");
    const guardar = enEdicion
      ? () => agenda.modificar(enEdicion.email, nombre, email)
      : () => agenda.agregar(new Contacto(nombre, email));
    const aviso = enEdicion ? "Contacto modificado" : "Contacto agregado";
    if (ejecutar(guardar, aviso, "No se pudo guardar el contacto")) {
      app.ir("Contactos");
    }
  };
};

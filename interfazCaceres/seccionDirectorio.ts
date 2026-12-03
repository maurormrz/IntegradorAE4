import { Contacto } from "../src/Contacto";
import { Contexto, avisar, intentar, leer, mostrarError } from "./ayudas";
import { edicion, ficha } from "./fichaContacto";

let editando = ""; // email del contacto que se edita en su propia tarjeta
let encontrado = ""; // email del contacto encontrado con "Buscar"

// Directorio compartido de la organización (RF-03), hecho con una Agenda
export const mostrarDirectorio = (vista: HTMLElement, ctx: Contexto): void => {
  const { directorio } = ctx.org;
  const tarjetas = directorio
    .listar()
    .map((c) =>
      c.email === editando
        ? edicion(c)
        : ficha(c, ctx.org.tieneCuenta(c), c.email === encontrado),
    );
  vista.innerHTML = `
    <section class="seccion">
      <h1>Directorio <span class="suave">${directorio.listar().length} contactos de la organización</span></h1>
      <div class="dos">
        <form class="panel" data-tipo="agregar">
          <h3>Agregar al directorio</h3>
          <input name="nombre" placeholder="Nombre completo" />
          <input name="email" placeholder="nombre@dominio.com" />
          <button type="submit" class="principal">Agregar</button>
          <p class="error" role="alert"></p>
        </form>
        <form class="panel" data-tipo="buscar">
          <h3>Buscar por email</h3>
          <input name="email" placeholder="luis@gmail.com" />
          <button type="submit">Buscar</button>
          <p class="error" role="alert"></p>
        </form>
      </div>
      <div class="contactos">${tarjetas.join("") || '<p class="vacia">El directorio está vacío.</p>'}</div>
    </section>`;

  vista.onclick = (evento) => {
    const boton = (evento.target as HTMLElement).closest<HTMLElement>(
      "[data-accion]",
    );
    const accion = boton?.dataset.accion;
    const email = boton?.dataset.email ?? "";
    if (accion === "editar" || accion === "cancelar") {
      editando = accion === "editar" ? email : "";
      ctx.redibujar();
    } else if (accion === "quitar") {
      directorio.eliminar(email); // la cuenta y los correos no se tocan
      avisar("Contacto quitado (sus correos se conservan)");
      ctx.redibujar();
    }
  };
  vista.onsubmit = (evento) => {
    evento.preventDefault();
    const form = evento.target as HTMLFormElement;
    const { tipo } = form.dataset;
    if (tipo === "buscar") {
      const contacto = directorio.consultar(leer(form, "email"));
      if (!contacto) {
        return mostrarError(
          form,
          "No hay nadie con ese email en el directorio",
        );
      }
      encontrado = contacto.email;
      return ctx.redibujar();
    }
    const nombre = leer(form, "nombre");
    const email = leer(form, "email");
    const fallo = intentar(() =>
      tipo === "agregar"
        ? directorio.agregar(new Contacto(nombre, email))
        : directorio.modificar(editando, nombre, email),
    );
    if (fallo) {
      return mostrarError(form, fallo);
    }
    avisar(tipo === "agregar" ? "Contacto agregado" : "Contacto modificado");
    editando = "";
    ctx.redibujar();
  };
};

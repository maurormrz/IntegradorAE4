import { Correo } from "../src/Correo";
import { App, campo, ejecutar, escapar } from "./componentes";

// Redactar un correo nuevo o seguir con un borrador (RF-02 y RF-07)
export const mostrarRedactar = (contenedor: HTMLElement, app: App): void => {
  const { agenda, cuenta } = app.sesion.usuario;
  const { borrador } = app.estado;
  const contactos = agenda.listar();
  const marcados = borrador?.destinatarios.map((d) => d.email) ?? [];
  const casillas = contactos
    .map((c) => {
      const marca = marcados.includes(c.email) ? "checked" : "";
      return `
        <label class="casilla">
          <input type="checkbox" name="para" value="${escapar(c.email)}" ${marca} />
          ${escapar(c.toString())}
        </label>`;
    })
    .join("");
  const agendaVacia = `<p class="vacio">Tu agenda está vacía: agregá contactos en "Contactos".</p>`;
  contenedor.innerHTML = `
    <h2>${borrador ? "Editar borrador" : "Nuevo correo"}</h2>
    <form class="formulario tarjeta">
      <p><strong>De:</strong> ${escapar(cuenta.propietario.toString())}</p>
      <fieldset>
        <legend>Para</legend>
        ${casillas || agendaVacia}
      </fieldset>
      <label>Asunto <input name="asunto" value="${escapar(borrador?.asunto ?? "")}" /></label>
      <label>
        Mensaje
        <textarea name="cuerpo" rows="8">${escapar(borrador?.cuerpo ?? "")}</textarea>
      </label>
      <div class="acciones">
        <button type="button" data-accion="guardar">Guardar borrador</button>
        <button type="submit" class="principal">Enviar</button>
      </div>
    </form>`;
  const form = contenedor.querySelector("form")!;

  // Guarda lo escrito: la primera vez crea el borrador y después lo edita
  const guardar = (): Correo => {
    const elegidos = new FormData(form).getAll("para");
    const datos = {
      asunto: campo(form, "asunto"),
      cuerpo: campo(form, "cuerpo"),
      destinatarios: contactos.filter((c) => elegidos.includes(c.email)),
    };
    if (app.estado.borrador) {
      cuenta.editarBorrador(app.estado.borrador, datos);
    } else {
      app.estado.borrador = cuenta.crearBorrador(datos);
      app.estado.borrador.marcarComoLeido(); // lo escribió el usuario
    }
    return app.estado.borrador;
  };

  contenedor.onclick = (evento) => {
    const accion = (evento.target as HTMLElement).dataset.accion;
    const error = "No se pudo guardar el borrador";
    if (accion === "guardar" && ejecutar(guardar, "Borrador guardado", error)) {
      app.refrescar();
    }
  };
  // Enviar = guardar el borrador y enviarlo; si falla, queda en Borradores
  contenedor.onsubmit = (evento) => {
    evento.preventDefault();
    const enviado = ejecutar(
      () => cuenta.enviar(guardar()),
      "Correo enviado",
      "No se pudo enviar (quedó guardado en Borradores)",
    );
    if (enviado) {
      app.ir("Enviados");
    } else {
      app.refrescar();
    }
  };
};

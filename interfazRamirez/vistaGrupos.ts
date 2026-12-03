import { App, campo, ejecutar, escapar, opciones } from "./componentes";

// Listas de distribución (adicional EnvioGrupal): un aviso para todos
export const mostrarGrupos = (contenedor: HTMLElement, app: App): void => {
  const { sesion } = app;
  const { agenda, grupos, cuenta } = sesion.usuario;
  const contactos = opciones(agenda.listar().map((c) => c.email));
  const tarjetas = [...grupos.values()].map((grupo) => {
    const nombre = escapar(grupo.nombre);
    const miembros = grupo.miembros().map((m) => m.nombreCompleto);
    return `
      <section class="tarjeta">
        <h3>${nombre} <span class="ayuda">${miembros.length} miembro(s)</span></h3>
        <p>${escapar(miembros.join(", ")) || "Todavía no tiene miembros."}</p>
        <form class="en-linea" data-grupo="${nombre}" data-tipo="miembro">
          <select name="email">${contactos}</select>
          <button type="submit">Agregar miembro</button>
        </form>
        <form class="formulario" data-grupo="${nombre}" data-tipo="aviso">
          <input name="asunto" placeholder="Asunto del aviso" />
          <textarea name="cuerpo" rows="3" placeholder="Mensaje"></textarea>
          <button type="submit" class="principal">Enviar a todo el grupo</button>
        </form>
      </section>`;
  });
  contenedor.innerHTML = `
    <h2>Grupos <span class="ayuda">envío grupal</span></h2>
    <form id="form-grupo" class="tarjeta en-linea">
      <input name="nombre" placeholder="Nombre del grupo" />
      <button type="submit">Crear grupo</button>
    </form>
    ${tarjetas.join("") || '<p class="vacio">Todavía no hay grupos.</p>'}`;

  contenedor.onsubmit = (evento) => {
    evento.preventDefault();
    const form = evento.target as HTMLFormElement;
    const grupo = grupos.get(form.dataset.grupo ?? "");
    let listo = false;
    if (form.id === "form-grupo") {
      const crear = () => sesion.crearGrupo(campo(form, "nombre"));
      listo = ejecutar(crear, "Grupo creado", "No se pudo crear el grupo");
    } else if (grupo && form.dataset.tipo === "miembro") {
      const agregar = () => {
        const contacto = agenda.consultar(campo(form, "email"));
        if (!contacto) {
          throw new Error("Elegí un contacto de la agenda");
        }
        grupo.agregarMiembro(contacto);
      };
      listo = ejecutar(agregar, "Miembro agregado", "No se pudo agregar");
    } else if (grupo) {
      // EnvioGrupal crea el borrador en la cuenta y lo envía a cada miembro
      const enviar = () =>
        grupo
          .enviar(cuenta, campo(form, "asunto"), campo(form, "cuerpo"))
          .marcarComoLeido(); // lo escribió el usuario
      const aviso = `Aviso enviado a ${grupo.miembros().length} miembro(s)`;
      const error = "No se pudo enviar el aviso (quedó en Borradores)";
      listo = ejecutar(enviar, aviso, error);
    }
    if (listo) {
      app.refrescar();
    }
  };
};

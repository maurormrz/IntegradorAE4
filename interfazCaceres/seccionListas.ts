import { EnvioGrupal } from "../src/adicionales/EnvioGrupal";
import {
  Contexto,
  avatar,
  avisar,
  escapar,
  intentar,
  leer,
  mostrarError,
} from "./ayudas";

const tarjetaDeLista = (lista: EnvioGrupal, opciones: string): string => {
  const nombre = escapar(lista.nombre);
  const miembros = lista
    .miembros()
    .map(
      (m) =>
        `<span class="miembro">${avatar(m.nombreCompleto)} ${escapar(m.nombreCompleto)}</span>`,
    )
    .join("");
  return `
    <article class="panel">
      <h3>${nombre} <span class="suave">${lista.miembros().length} miembro(s)</span></h3>
      <div class="miembros">${miembros || '<p class="vacia">Sin miembros todavía.</p>'}</div>
      <form data-lista="${nombre}" data-tipo="sumar">
        <div class="en-fila"><select name="email">${opciones}</select><button type="submit">Sumar a la lista</button></div>
        <p class="error" role="alert"></p>
      </form>
      <form class="aviso-lista" data-lista="${nombre}" data-tipo="enviar">
        <input name="asunto" placeholder="Asunto del aviso" />
        <textarea name="cuerpo" rows="2" placeholder="Mensaje para toda la lista"></textarea>
        <button type="submit" class="principal">Enviar a la lista</button>
        <p class="error" role="alert"></p>
      </form>
    </article>`;
};

// Listas de distribución de toda la organización (adicional EnvioGrupal)
export const mostrarListas = (vista: HTMLElement, ctx: Contexto): void => {
  const { org } = ctx;
  const opciones = org.directorio
    .listar()
    .map(
      (c) =>
        `<option value="${escapar(c.email)}">${escapar(c.nombreCompleto)}</option>`,
    )
    .join("");
  const listas = [...org.listas.values()].map((l) =>
    tarjetaDeLista(l, opciones),
  );
  vista.innerHTML = `
    <section class="seccion">
      <h1>Listas de distribución <span class="suave">compartidas por la organización</span></h1>
      <form class="panel" data-tipo="crear">
        <div class="en-fila">
          <input name="nombre" placeholder="Nombre de la lista nueva" />
          <button type="submit">Crear lista</button>
        </div>
        <p class="error" role="alert"></p>
      </form>
      <div class="listas">${listas.join("") || '<p class="vacia">Todavía no hay listas.</p>'}</div>
    </section>`;

  vista.onsubmit = (evento) => {
    evento.preventDefault();
    const form = evento.target as HTMLFormElement;
    const lista = org.listas.get(form.dataset.lista ?? "");
    // Cada formulario hace una operación y dice qué avisar si sale bien
    const acciones: Record<string, () => string> = {
      crear: () =>
        `Lista "${org.crearLista(leer(form, "nombre")).nombre}" creada`,
      sumar: () => {
        const contacto = org.directorio.consultar(leer(form, "email"));
        if (!contacto) {
          throw new Error("Elegí un contacto del directorio");
        }
        lista!.agregarMiembro(contacto);
        return `${contacto.nombreCompleto} se sumó a la lista`;
      },
      enviar: () => {
        const asunto = leer(form, "asunto");
        lista!
          .enviar(org.cuenta, asunto, leer(form, "cuerpo"))
          .marcarComoLeido();
        return `Aviso enviado a ${lista!.miembros().length} miembro(s)`;
      },
    };
    let aviso = "";
    const fallo = intentar(() => {
      aviso = acciones[form.dataset.tipo ?? ""]();
    });
    if (fallo) {
      const extra =
        form.dataset.tipo === "enviar" ? " (quedó en Borradores)" : "";
      return mostrarError(form, fallo + extra);
    }
    avisar(aviso);
    ctx.redibujar();
  };
};

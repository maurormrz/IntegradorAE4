import { Correo } from "../src/Correo";
import {
  Contexto,
  avisar,
  cerrarVentana,
  escapar,
  intentar,
  leer,
  llenarVentana,
  ventana,
} from "./ayudas";

// Redactar en una ventana modal. La primera vez que se guarda se crea el
// borrador y después se edita el mismo (RF-07). Se envía con la cuenta (RF-02)
export const abrirRedactar = (ctx: Contexto, borrador?: Correo): void => {
  const { org } = ctx;
  const cuenta = org.cuenta;
  let actual = borrador;

  const dibujar = (error = "", ok = "") => {
    const marcados = actual?.destinatarios.map((d) => d.email) ?? [];
    const chips = org.directorio
      .listar()
      .map((c) => {
        const marca = marcados.includes(c.email) ? "checked" : "";
        const sinCuenta = org.tieneCuenta(c)
          ? ""
          : " <small>sin cuenta</small>";
        return `<label class="elegible"><input type="checkbox" name="para" value="${escapar(c.email)}" ${marca} /> ${escapar(c.nombreCompleto)}${sinCuenta}</label>`;
      })
      .join("");
    llenarVentana(`
      <form class="redactar">
        <header>
          <h2>${actual ? "Borrador" : "Nuevo correo"}</h2>
          <button type="button" class="cerrar" data-accion="cerrar" aria-label="Cerrar">✕</button>
        </header>
        <p class="suave">De ${escapar(cuenta.propietario.toString())}</p>
        <fieldset><legend>Para</legend>${chips}</fieldset>
        <input name="asunto" placeholder="Asunto" value="${escapar(actual?.asunto ?? "")}" />
        <textarea name="cuerpo" rows="6" placeholder="Escribí tu mensaje…">${escapar(actual?.cuerpo ?? "")}</textarea>
        <p class="error" role="alert">${escapar(error)}</p>
        <p class="ok">${ok}</p>
        <footer>
          <button type="button" data-accion="guardar">Guardar borrador</button>
          <button type="submit" class="principal">Enviar</button>
        </footer>
      </form>`);
  };

  // Guarda lo escrito con las operaciones de la cuenta
  const guardar = (): Correo => {
    const form = ventana().querySelector("form")!;
    const elegidos = new FormData(form).getAll("para");
    const datos = {
      asunto: leer(form, "asunto"),
      cuerpo: leer(form, "cuerpo"),
      destinatarios: org.directorio
        .listar()
        .filter((c) => elegidos.includes(c.email)),
    };
    if (actual) {
      cuenta.editarBorrador(actual, datos);
    } else {
      actual = cuenta.crearBorrador(datos);
      actual.marcarComoLeido(); // lo escribió el usuario
    }
    return actual;
  };

  dibujar();
  ventana().onclick = (evento) => {
    const accion = (evento.target as HTMLElement).dataset.accion;
    if (accion === "cerrar") {
      cerrarVentana();
    } else if (accion === "guardar") {
      const fallo = intentar(guardar);
      dibujar(fallo, fallo ? "" : "Borrador guardado");
      ctx.redibujar();
    }
  };
  // Enviar = guardar y enviar; si falla, el borrador queda en Borradores
  ventana().onsubmit = (evento) => {
    evento.preventDefault();
    const fallo = intentar(() => cuenta.enviar(guardar()));
    ctx.redibujar();
    if (fallo) {
      return dibujar(`No se pudo enviar: ${fallo}. Quedó en Borradores.`);
    }
    cerrarVentana();
    avisar("Correo enviado");
  };
};

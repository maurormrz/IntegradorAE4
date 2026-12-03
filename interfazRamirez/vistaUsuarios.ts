import { App, boton, campo, ejecutar, escapar } from "./componentes";

// Cuentas registradas en el servidor y alta de un usuario nuevo
export const mostrarUsuarios = (contenedor: HTMLElement, app: App): void => {
  const { sesion } = app;
  const actual = sesion.usuario.cuenta.propietario;
  const filas = sesion
    .listarUsuarios()
    .map((c) => {
      const enUso = c.igualA(actual);
      return `
      <tr class="${enUso ? "elegido" : ""}">
        <td>${escapar(c.nombreCompleto)}</td>
        <td>${escapar(c.email)}</td>
        <td>${enUso ? "En uso" : boton("usar", "Usar esta cuenta", c.email)}</td>
      </tr>`;
    })
    .join("");
  contenedor.innerHTML = `
    <h2>Usuarios <span class="ayuda">cada uno tiene su cuenta en el servidor</span></h2>
    <section class="tarjeta">
      <h3>Registrar un usuario nuevo</h3>
      <form class="en-linea">
        <label>Nombre completo <input name="nombre" /></label>
        <label>Email <input name="email" /></label>
        <button type="submit" class="principal">Registrar</button>
      </form>
      <p class="ayuda">Para escribirle, otro usuario tiene que agregarlo a su agenda.</p>
    </section>
    <table class="tabla">
      <thead><tr><th>Nombre</th><th>Email</th><th></th></tr></thead>
      <tbody>${filas}</tbody>
    </table>`;

  contenedor.onclick = (evento) => {
    const elegido = (evento.target as HTMLElement).closest<HTMLElement>(
      "[data-accion=usar]",
    );
    if (elegido) {
      sesion.cambiarUsuario(elegido.dataset.valor ?? "");
      app.ir("Entrada");
    }
  };
  contenedor.onsubmit = (evento) => {
    evento.preventDefault();
    const form = evento.target as HTMLFormElement;
    const registrar = () =>
      sesion.registrarUsuario(campo(form, "nombre"), campo(form, "email"));
    if (ejecutar(registrar, "Usuario registrado", "No se pudo registrar")) {
      app.refrescar();
    }
  };
};

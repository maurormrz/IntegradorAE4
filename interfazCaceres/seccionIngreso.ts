import {
  Contexto,
  avatar,
  avisar,
  escapar,
  intentar,
  leer,
  mostrarError,
} from "./ayudas";

// "¿Quién sos?": elegir con qué usuario entrar o crear una cuenta nueva
export const mostrarIngreso = (vista: HTMLElement, ctx: Contexto): void => {
  const { org } = ctx;
  const tarjetas = org.usuarios().map((contacto) => {
    // Cada usuario tiene su cuenta en el servidor: se cuentan sus no leídos
    const entrada = org.servidor.cuentaDe(contacto).entrada.correos;
    const sinLeer = org.estadisticas.contarNoLeidos(entrada);
    const actual = org.hayUsuario() && org.cuenta.propietario.igualA(contacto);
    return `
      <button type="button" class="usuario ${actual ? "actual" : ""}" data-email="${escapar(contacto.email)}">
        ${avatar(contacto.nombreCompleto)}
        <span class="nombre">${escapar(contacto.nombreCompleto)}</span>
        <span class="suave">${escapar(contacto.email)}</span>
        <span class="pildora">${sinLeer} sin leer</span>
      </button>`;
  });
  vista.innerHTML = `
    <section class="ingreso">
      <h1>¿Quién sos?</h1>
      <p class="suave">Elegí con qué usuario entrar al tablero.</p>
      <div class="usuarios">${tarjetas.join("")}</div>
      <form class="panel">
        <h3>Crear una cuenta</h3>
        <div class="en-fila">
          <input name="nombre" placeholder="Nombre completo" />
          <input name="email" placeholder="nombre@dominio.com" />
          <button type="submit" class="principal">Crear cuenta</button>
        </div>
        <p class="error" role="alert"></p>
      </form>
    </section>`;

  vista.onclick = (evento) => {
    const elegido = (evento.target as HTMLElement).closest<HTMLElement>(
      "[data-email]",
    );
    if (elegido) {
      org.entrarComo(elegido.dataset.email ?? "");
      location.hash = "#/bandejas";
    }
  };
  vista.onsubmit = (evento) => {
    evento.preventDefault();
    const form = evento.target as HTMLFormElement;
    const crear = () =>
      org.registrarUsuario(leer(form, "nombre"), leer(form, "email"));
    const fallo = intentar(crear);
    if (fallo) {
      return mostrarError(form, fallo);
    }
    avisar("Cuenta creada: ya podés entrar con ella");
    ctx.redibujar();
  };
};

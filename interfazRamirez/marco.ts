import { App, Pantalla, escapar } from "./componentes";

// Partes fijas de la página: el selector de usuario y el menú lateral

export const dibujarUsuarios = (selector: HTMLSelectElement, app: App) => {
  const actual = app.sesion.usuario.cuenta.propietario;
  selector.innerHTML = app.sesion
    .listarUsuarios()
    .map((c) => {
      const marca = c.igualA(actual) ? "selected" : "";
      return `<option value="${escapar(c.email)}" ${marca}>${escapar(c.nombreCompleto)}</option>`;
    })
    .join("");
};

// El menú muestra los no leídos de la Entrada (reduce) y los filtros usados
export const dibujarMenu = (menu: HTMLElement, app: App): void => {
  const { sesion, estado } = app;
  const { cuenta, filtros } = sesion.usuario;
  const noLeidos = sesion.estadisticas.contarNoLeidos(cuenta.entrada.correos);
  const opciones: [Pantalla, string][] = [
    ["Redactar", "✎ Redactar"],
    ["Entrada", `Entrada ${noLeidos > 0 ? `<b>${noLeidos}</b>` : ""}`],
    ["Enviados", "Enviados"],
    ["Borradores", "Borradores"],
    ["Eliminados", "Eliminados"],
    ["Favoritos", "★ Favoritos"],
    ["Filtros", `Filtros <span>${filtros.listar().length}/5</span>`],
    ["Contactos", "Contactos"],
    ["Grupos", "Grupos"],
    ["Estadisticas", "Estadísticas"],
  ];
  menu.innerHTML = opciones
    .map(([pantalla, texto]) => {
      const activo = pantalla === estado.pantalla ? "activo" : "";
      return `<button type="button" data-pantalla="${pantalla}" class="${activo}">${texto}</button>`;
    })
    .join("");
};

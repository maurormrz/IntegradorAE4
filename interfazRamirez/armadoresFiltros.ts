import { CriterioFiltro, crearFiltroPersonales } from "../src/Filtro";
import { FiltroCompuesto, OperadorLogico } from "../src/FiltroCompuesto";
import { armarFiltro, exigirNombre } from "./armarFiltro";
import { App, campo } from "./componentes";
import { EJEMPLOS, PERSONALES } from "./formulariosFiltros";

// Cada formulario arma un filtro con lo que ya existe; la vista lo registra
export const armarDesde: Record<
  string,
  (form: HTMLFormElement, app: App) => CriterioFiltro
> = {
  "form-ejemplo": (form, app) => {
    const clave = campo(form, "clave");
    if (clave !== PERSONALES) {
      return EJEMPLOS[clave]();
    }
    const contacto = app.sesion.usuario.agenda.consultar(
      campo(form, "contacto"),
    );
    if (!contacto) {
      throw new Error("Elegí un contacto de la agenda");
    }
    return crearFiltroPersonales(contacto);
  },
  "form-personalizado": (form) => {
    const marcada = (nombre: string) => new FormData(form).has(nombre);
    return armarFiltro(campo(form, "nombre"), {
      dominio: campo(form, "dominio"),
      asunto: campo(form, "asunto"),
      cuerpo: campo(form, "cuerpo"),
      soloNoLeidos: marcada("soloNoLeidos"),
      soloFavoritos: marcada("soloFavoritos"),
      operador: campo(form, "operador") as "AND" | "OR",
      negar: marcada("negar"),
    });
  },
  "form-combinar": (form, app) => {
    const elegidos = new FormData(form).getAll("filtros");
    const registrados = app.sesion.usuario.filtros.listar();
    const nombre = exigirNombre(campo(form, "nombre"));
    const operador = campo(form, "operador") as OperadorLogico;
    const combinados = registrados.filter((f) => elegidos.includes(f.nombre));
    return new FiltroCompuesto(nombre, operador, combinados);
  },
};

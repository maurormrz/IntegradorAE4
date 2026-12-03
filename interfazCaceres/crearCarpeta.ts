import {
  CriterioFiltro,
  Filtro,
  crearFiltroAcademicos,
  crearFiltroPendientes,
  crearFiltroPersonales,
  crearFiltroSeguimiento,
  crearFiltroUCP,
} from "../src/Filtro";
import { FiltroCompuesto, OperadorLogico } from "../src/FiltroCompuesto";
import { Contexto, leer } from "./ayudas";
import { Regla, armarCarpeta, nombreDeCarpeta } from "./reglas";

// Las fábricas de src/Filtro.ts que no necesitan datos extra
export const PLANTILLAS: Record<string, () => Filtro> = {
  "Correos de la UCP": crearFiltroUCP,
  "Correos académicos importantes": crearFiltroAcademicos,
  "Pendientes de revisión": crearFiltroPendientes,
  "Correos para seguimiento": crearFiltroSeguimiento,
};
export const PERSONALES = "Correos personales prioritarios"; // necesita un contacto

// Las tres filas del constructor de reglas
const leerReglas = (form: HTMLFormElement): Regla[] =>
  [1, 2, 3].map((n) => ({
    campo: leer(form, `campo${n}`),
    valor: leer(form, `valor${n}`),
    negar: new FormData(form).has(`negar${n}`),
  }));

// Cómo arma su carpeta cada formulario, siempre con funciones existentes
export const armarDesde: Record<
  string,
  (form: HTMLFormElement, ctx: Contexto) => CriterioFiltro
> = {
  plantilla: (form, ctx) => {
    const plantilla = leer(form, "plantilla");
    if (plantilla !== PERSONALES) {
      return PLANTILLAS[plantilla]();
    }
    const contacto = ctx.org.directorio.consultar(leer(form, "contacto"));
    if (!contacto) {
      throw new Error("Elegí un contacto del directorio");
    }
    return crearFiltroPersonales(contacto);
  },
  reglas: (form) => {
    const operador = leer(form, "operador") as "AND" | "OR";
    return armarCarpeta(leer(form, "nombre"), leerReglas(form), operador);
  },
  combinar: (form, ctx) => {
    const elegidas = new FormData(form).getAll("carpetas");
    const nombre = nombreDeCarpeta(leer(form, "nombre"));
    const operador = leer(form, "operador") as OperadorLogico;
    const carpetas = ctx.org.filtros
      .listar()
      .filter((carpeta) => elegidas.includes(carpeta.nombre));
    return new FiltroCompuesto(nombre, operador, carpetas);
  },
};

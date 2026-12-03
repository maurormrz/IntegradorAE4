import {
  Filtro,
  crearFiltroAcademicos,
  crearFiltroPendientes,
  crearFiltroSeguimiento,
  crearFiltroUCP,
} from "../src/Filtro";
import { App, escapar, opciones } from "./componentes";

// Las fábricas de src/Filtro.ts que no necesitan datos extra
export const EJEMPLOS: Record<string, () => Filtro> = {
  "Correos de la UCP": crearFiltroUCP,
  "Correos académicos importantes": crearFiltroAcademicos,
  "Pendientes de revisión": crearFiltroPendientes,
  "Correos para seguimiento": crearFiltroSeguimiento,
};
export const PERSONALES = "Correos personales prioritarios"; // necesita un contacto

// Los tres formularios para crear un filtro nuevo
export const formulariosDeFiltros = (app: App): string => {
  const { agenda, filtros } = app.sesion.usuario;
  const contactos = opciones(agenda.listar().map((c) => c.email));
  const casillas = filtros
    .listar()
    .map(
      (f) =>
        `<label class="casilla"><input type="checkbox" name="filtros" value="${escapar(f.nombre)}" /> ${escapar(f.nombre)}</label>`,
    )
    .join("");
  return `
    <section class="tarjeta">
      <h3>Registrar un filtro de ejemplo</h3>
      <form id="form-ejemplo" class="en-linea">
        <label>Filtro <select name="clave">${opciones([...Object.keys(EJEMPLOS), PERSONALES])}</select></label>
        <label>Contacto (solo para "personales") <select name="contacto">${contactos}</select></label>
        <button type="submit">Registrar</button>
      </form>
    </section>
    <section class="tarjeta">
      <h3>Crear un filtro personalizado</h3>
      <form id="form-personalizado" class="formulario">
        <label>Nombre <input name="nombre" placeholder="Ej.: Exámenes sin leer" /></label>
        <div class="grilla">
          <label>Dominio del remitente <input name="dominio" placeholder="ucp.edu.ar" /></label>
          <label>El asunto contiene <input name="asunto" /></label>
          <label>El mensaje contiene <input name="cuerpo" /></label>
        </div>
        <label class="casilla"><input type="checkbox" name="soloNoLeidos" /> Solo no leídos</label>
        <label class="casilla"><input type="checkbox" name="soloFavoritos" /> Solo favoritos</label>
        <label>Combinar las condiciones con
          <select name="operador"><option value="AND">Y (todas)</option><option value="OR">O (alguna)</option></select>
        </label>
        <label class="casilla"><input type="checkbox" name="negar" /> Negar el resultado (NO)</label>
        <button type="submit">Crear y registrar</button>
      </form>
    </section>
    <section class="tarjeta">
      <h3>Combinar filtros registrados (filtro compuesto)</h3>
      <form id="form-combinar" class="formulario">
        <label>Nombre <input name="nombre" /></label>
        <div>${casillas || '<p class="vacio">No hay filtros para combinar.</p>'}</div>
        <label>Operador <select name="operador">${opciones(["AND", "OR", "NOT"])}</select></label>
        <button type="submit">Combinar y registrar</button>
      </form>
    </section>`;
};

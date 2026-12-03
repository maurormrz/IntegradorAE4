import { Contexto, escapar, opciones } from "./ayudas";
import { PERSONALES, PLANTILLAS } from "./crearCarpeta";
import { CAMPOS } from "./reglas";

// Tres filas de reglas: campo, texto y si se niega
const fila = (n: number): string => `
  <div class="regla">
    <select name="campo${n}"><option value="">— sin usar —</option>${opciones(Object.keys(CAMPOS))}</select>
    <input name="valor${n}" placeholder="texto" />
    <label class="no"><input type="checkbox" name="negar${n}" /> NO</label>
  </div>`;

// Los tres formularios para crear una carpeta
export const formulariosDeCarpeta = (ctx: Contexto): string => {
  const { org } = ctx;
  const contactos = opciones(org.directorio.listar().map((c) => c.email));
  const casillas = org.filtros
    .listar()
    .map(
      (f) =>
        `<label class="elegible"><input type="checkbox" name="carpetas" value="${escapar(f.nombre)}" /> ${escapar(f.nombre)}</label>`,
    )
    .join("");
  return `
    <div class="nuevas">
      <form class="panel" data-tipo="plantilla">
        <h3>Desde una plantilla</h3>
        <select name="plantilla">${opciones([...Object.keys(PLANTILLAS), PERSONALES])}</select>
        <label>Contacto (solo para "personales") <select name="contacto">${contactos}</select></label>
        <button type="submit">Crear carpeta</button>
        <p class="error" role="alert"></p>
      </form>
      <form class="panel" data-tipo="reglas">
        <h3>Con reglas</h3>
        <input name="nombre" placeholder="Nombre de la carpeta" />
        ${[1, 2, 3].map(fila).join("")}
        <label>Combinar las reglas con
          <select name="operador"><option value="AND">Y (todas)</option><option value="OR">O (alguna)</option></select>
        </label>
        <button type="submit">Crear carpeta</button>
        <p class="error" role="alert"></p>
      </form>
      <form class="panel" data-tipo="combinar">
        <h3>Combinando carpetas</h3>
        <input name="nombre" placeholder="Nombre de la carpeta" />
        <div class="chips">${casillas || '<p class="vacia">Primero creá alguna carpeta.</p>'}</div>
        <select name="operador">${opciones(["AND", "OR", "NOT"])}</select>
        <button type="submit">Crear carpeta</button>
        <p class="error" role="alert"></p>
      </form>
    </div>`;
};

import { Filtro } from "../src/Filtro";
import {
  PredicadoCorreo,
  and,
  asuntoIncluye,
  cuerpoIncluye,
  deDominio,
  esFavorito,
  esNoLeido,
  not,
  or,
} from "../src/Predicados";

// Lo que el usuario completa en el formulario de filtro personalizado
export interface Condiciones {
  dominio: string;
  asunto: string;
  cuerpo: string;
  soloNoLeidos: boolean;
  soloFavoritos: boolean;
  operador: "AND" | "OR";
  negar: boolean;
}

// Un filtro se identifica por su nombre: no puede quedar vacío
export const exigirNombre = (nombre: string): string => {
  const limpio = nombre.trim();
  if (limpio === "") {
    throw new Error("Escribí un nombre para el filtro");
  }
  return limpio;
};

// Arma un Filtro reutilizando los predicados existentes (no guarda correos)
export const armarFiltro = (nombre: string, c: Condiciones): Filtro => {
  const limpio = exigirNombre(nombre);
  // Cada opción: [¿el usuario la completó?, predicado que la evalúa]
  const opciones: [boolean, PredicadoCorreo][] = [
    [c.dominio !== "", deDominio(c.dominio.replace("@", ""))],
    [c.asunto !== "", asuntoIncluye(c.asunto)],
    [c.cuerpo !== "", cuerpoIncluye(c.cuerpo)],
    [c.soloNoLeidos, esNoLeido()],
    [c.soloFavoritos, esFavorito()],
  ];
  const elegidos = opciones
    .filter(([completada]) => completada)
    .map(([, predicado]) => predicado);
  if (elegidos.length === 0) {
    throw new Error("Elegí al menos una condición");
  }
  const combinado = c.operador === "AND" ? and(...elegidos) : or(...elegidos);
  return new Filtro(limpio, c.negar ? not(combinado) : combinado);
};

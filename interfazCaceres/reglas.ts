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

// Qué puede mirar una regla y qué predicado existente la evalúa
export const CAMPOS: Record<string, (texto: string) => PredicadoCorreo> = {
  "Dominio del remitente": (texto) => deDominio(texto.replace("@", "")),
  "Asunto contiene": (texto) => asuntoIncluye(texto),
  "Mensaje contiene": (texto) => cuerpoIncluye(texto),
  "No leído": () => esNoLeido(),
  Favorito: () => esFavorito(),
};

// Los campos que necesitan que el usuario escriba un texto
const CON_TEXTO = [
  "Dominio del remitente",
  "Asunto contiene",
  "Mensaje contiene",
];

// Una fila del constructor: el campo ("" = fila sin usar), el texto y si se niega
export interface Regla {
  campo: string;
  valor: string;
  negar: boolean;
}

// Una carpeta se identifica por su nombre: no puede quedar vacío
export const nombreDeCarpeta = (nombre: string): string => {
  const limpio = nombre.trim();
  if (limpio === "") {
    throw new Error("Escribí un nombre para la carpeta");
  }
  return limpio;
};

// Cada regla se convierte en un predicado (negado si se pide) y todas
// se combinan con Y (AND) u O (OR). El resultado es un Filtro: no guarda correos.
export const armarCarpeta = (
  nombre: string,
  reglas: Regla[],
  operador: "AND" | "OR",
): Filtro => {
  const limpio = nombreDeCarpeta(nombre);
  const usadas = reglas.filter((regla) => regla.campo !== "");
  if (usadas.length === 0) {
    throw new Error("Elegí al menos una regla");
  }
  const sinTexto = usadas.find(
    (r) => CON_TEXTO.includes(r.campo) && r.valor.trim() === "",
  );
  if (sinTexto) {
    throw new Error(`La regla "${sinTexto.campo}" necesita un texto`);
  }
  const predicados = usadas.map((regla) => {
    const predicado = CAMPOS[regla.campo](regla.valor.trim());
    return regla.negar ? not(predicado) : predicado;
  });
  const combinado = operador === "AND" ? and(...predicados) : or(...predicados);
  return new Filtro(limpio, combinado);
};

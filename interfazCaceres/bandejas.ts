// Las cuatro bandejas de una cuenta, en el orden de las columnas del tablero.
// Son los mismos nombres que usa cada Bandeja del dominio (Bandeja.nombre).
export type NombreBandeja =
  "Entrada" | "Borradores" | "Enviados" | "Eliminados";

export const BANDEJAS: NombreBandeja[] = [
  "Entrada",
  "Borradores",
  "Enviados",
  "Eliminados",
];

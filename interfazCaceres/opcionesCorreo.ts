import { Correo } from "../src/Correo";
import { Favoritos } from "../src/adicionales/Favoritos";
import { NombreBandeja } from "./bandejas";
import { Contexto } from "./ayudas";

const boton = (accion: string, texto: string): string =>
  `<button type="button" data-accion="${accion}">${texto}</button>`;

// Qué se puede hacer con el correo según la bandeja en la que está (RF-06)
export const botones = (correo: Correo, bandeja?: NombreBandeja): string => {
  if (bandeja === "Eliminados") {
    return boton("restaurar", "↩ Restaurar");
  }
  if (bandeja === "Borradores") {
    return boton("editar", "✎ Seguir editando") + boton("eliminar", "Eliminar");
  }
  const leido = correo.leido ? "Marcar como no leído" : "Marcar como leído";
  const favorito = correo.favorito ? "☆ Quitar de favoritos" : "★ Favorito";
  return (
    boton("leido", leido) +
    boton("favorito", favorito) +
    boton("eliminar", "Eliminar")
  );
};

type Accion = (correo: Correo, ctx: Contexto) => void;

// Cada botón usa una operación existente; los favoritos, la clase Favoritos
export const acciones: Record<string, Accion> = {
  leido: (c) => (c.leido ? c.marcarComoNoLeido() : c.marcarComoLeido()),
  favorito: (c, ctx) => {
    const favoritos = new Favoritos(ctx.org.cuenta);
    return c.favorito ? favoritos.desmarcar(c) : favoritos.marcar(c);
  },
  eliminar: (c, ctx) => ctx.org.cuenta.eliminar(c),
  restaurar: (c, ctx) => ctx.org.cuenta.restaurar(c),
};

// Las acciones que mueven el correo cierran la ventana con un aviso
export const avisos: Record<string, (c: Correo, ctx: Contexto) => string> = {
  eliminar: () => "El correo pasó a Eliminados",
  restaurar: (c, ctx) => `El correo volvió a ${ctx.org.ubicacion(c)}`,
};

import { Correo } from "../src/Correo";
import { NombreColeccion } from "./Sesion";
import { App, boton, ejecutar } from "./componentes";

// Botones del detalle según la bandeja en la que está el correo (RF-06)
export const botonesPara = (
  correo: Correo,
  nombre: NombreColeccion,
): string[] => {
  if (nombre === "Eliminados") {
    return [boton("restaurar", "Restaurar")];
  }
  if (nombre === "Borradores") {
    return [boton("editar", "Editar borrador"), boton("eliminar", "Eliminar")];
  }
  return [
    boton("leido", correo.leido ? "Marcar como no leído" : "Marcar como leído"),
    boton("favorito", correo.favorito ? "Quitar de favoritos" : "★ Favorito"),
    boton("eliminar", "Eliminar"),
  ];
};

// Qué hace cada botón: siempre una operación que ya existe en src/
export const acciones: Record<string, (correo: Correo, app: App) => void> = {
  leido: (c) => (c.leido ? c.marcarComoNoLeido() : c.marcarComoLeido()),
  favorito: (c) => (c.favorito ? c.desmarcarFavorito() : c.marcarFavorito()),
  eliminar: (c, app) =>
    ejecutar(
      () => app.sesion.usuario.cuenta.eliminar(c),
      "El correo se movió a Eliminados",
      "No se pudo eliminar",
    ),
  restaurar: (c, app) =>
    ejecutar(
      () => app.sesion.usuario.cuenta.restaurar(c),
      "El correo volvió a su bandeja de origen",
      "No se pudo restaurar",
    ),
  editar: (c, app) => app.ir("Redactar", { borrador: c }),
};

import { Contacto } from "../src/Contacto";
import { crearFiltroPendientes, crearFiltroUCP } from "../src/Filtro";
import { GestorCorreos } from "../src/GestorCorreos";
import { Organizacion } from "./Organizacion";

// Datos para la demostración. Todo se arma con las operaciones existentes,
// igual que si lo hicieran los usuarios desde el tablero.
export const cargarEjemplo = (org: Organizacion): void => {
  const ana = org.registrarUsuario("Ana Pérez", "ana@ucp.edu.ar");
  const luis = org.registrarUsuario("Luis Gómez", "luis@gmail.com");
  const sofia = org.registrarUsuario("Sofía Díaz", "sofia@ucp.edu.ar");
  const marcos = org.registrarUsuario("Marcos Ruiz", "marcos@gmail.com");
  // Alguien de afuera: está en el directorio, pero no tiene cuenta
  const secretaria = new Contacto(
    "Secretaría Académica",
    "secretaria@ucp.edu.ar",
  );
  org.directorio.agregar(secretaria);

  // Borrador + enviar; quien lo escribió ya lo leyó
  const enviar = (
    de: GestorCorreos,
    para: GestorCorreos[],
    asunto: string,
    cuerpo: string,
  ) => {
    const destinatarios = para.map((cuenta) => cuenta.propietario);
    const borrador = de.crearBorrador({ asunto, cuerpo, destinatarios });
    de.enviar(borrador);
    borrador.marcarComoLeido();
  };
  enviar(
    sofia,
    [ana, marcos],
    "Examen final de Paradigmas",
    "El examen es el lunes a las 18 h en el aula 5.",
  );
  enviar(
    luis,
    [ana],
    "Reunión de proyecto",
    "¿Nos juntamos el jueves para avanzar con el TP?",
  );
  enviar(
    marcos,
    [ana, luis],
    "Entrega del TP",
    "Recuerden que la entrega es el viernes.",
  );
  enviar(
    luis,
    [ana],
    "Promoción de un curso",
    "Curso de verano con descuento.",
  );
  enviar(sofia, [ana], "Consulta sobre el examen", "¿Entran los filtros?");
  enviar(
    ana,
    [luis, sofia, marcos],
    "Bienvenidos al tablero",
    "Les comparto el nuevo tablero del gestor de correos.",
  );
  ana
    .crearBorrador({
      asunto: "Resumen de la reunión",
      cuerpo: "Falta elegir a quién enviarlo.",
    })
    .marcarComoLeido();

  // Ana leyó la reunión (y la marcó favorita) y eliminó la promoción
  const [reunion] = ana.buscarEnEntrada("Reunión de proyecto");
  reunion.marcarComoLeido();
  reunion.marcarFavorito();
  ana.eliminar(ana.buscarEnEntrada("Promoción de un curso")[0]);

  // Carpetas de Ana y una lista de distribución para todos
  const carpetasDeAna = org.carpetasDe(ana.propietario.email);
  carpetasDeAna.registrar(crearFiltroUCP());
  carpetasDeAna.registrar(crearFiltroPendientes());
  const equipo = org.crearLista("Equipo del TP");
  [luis, sofia, marcos].forEach((c) => equipo.agregarMiembro(c.propietario));
};

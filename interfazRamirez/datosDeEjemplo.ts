import { crearFiltroAcademicos, crearFiltroUCP } from "../src/Filtro";
import { Sesion, Usuario } from "./Sesion";

// Las personas de Escenario.test. Todo se arma con las operaciones existentes,
// igual que si lo hiciera alguien usando la interfaz.
export const cargarDatosDeEjemplo = (sesion: Sesion): void => {
  const ana = sesion.registrarUsuario("Ana Pérez", "ana@ucp.edu.ar");
  const luis = sesion.registrarUsuario("Luis Gómez", "luis@gmail.com");
  const sofia = sesion.registrarUsuario("Sofía Díaz", "sofia@ucp.edu.ar");
  const marcos = sesion.registrarUsuario("Marcos Ruiz", "marcos@gmail.com");
  const todos = [ana, luis, sofia, marcos];
  const contactoDe = (usuario: Usuario) => usuario.cuenta.propietario;

  // Cada uno tiene a los otros tres en su agenda
  todos.forEach((usuario) =>
    todos
      .filter((otro) => otro !== usuario)
      .forEach((otro) => usuario.agenda.agregar(contactoDe(otro))),
  );

  // Como en la interfaz: borrador + enviar; quien lo escribió ya lo leyó
  const enviar = (
    de: Usuario,
    para: Usuario[],
    asunto: string,
    cuerpo: string,
  ) => {
    const destinatarios = para.map(contactoDe);
    const borrador = de.cuenta.crearBorrador({ asunto, cuerpo, destinatarios });
    de.cuenta.enviar(borrador);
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
  enviar(sofia, [ana], "Consulta sobre el examen", "¿Entran los filtros?");
  enviar(
    ana,
    [luis, sofia, marcos],
    "Bienvenidos",
    "Este es el gestor de correos del TP.",
  );
  ana.cuenta
    .crearBorrador({
      asunto: "Resumen de la reunión",
      cuerpo: "Falta elegir a quién enviarlo.",
    })
    .marcarComoLeido();

  // Ana ya leyó la reunión y la marcó como favorita
  const reunion = ana.cuenta.buscarEnEntrada("Reunión de proyecto")[0];
  reunion.marcarComoLeido();
  reunion.marcarFavorito();

  // Filtros y un grupo de Ana (la usuaria activa)
  ana.filtros.registrar(crearFiltroUCP());
  ana.filtros.registrar(crearFiltroAcademicos());
  const grupo = sesion.crearGrupo("Compañeros de TP");
  ana.agenda.listar().forEach((contacto) => grupo.agregarMiembro(contacto));
};

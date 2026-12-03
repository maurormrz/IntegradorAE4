import { cargarDatosDeEjemplo } from "../../interfazRamirez/datosDeEjemplo";
import { Sesion } from "../../interfazRamirez/Sesion";

// Guía: los datos de ejemplo se arman solo con operaciones existentes
// (registrar, agregar a la agenda, crearBorrador, enviar, registrar filtros).
describe("datosDeEjemplo", () => {
  let sesion: Sesion;

  beforeEach(() => {
    sesion = new Sesion();
    cargarDatosDeEjemplo(sesion);
  });

  it("registra a Ana, Luis, Sofía y Marcos, con Ana como usuaria activa", () => {
    expect(sesion.listarUsuarios().map((c) => c.nombreCompleto)).toEqual([
      "Ana Pérez",
      "Luis Gómez",
      "Sofía Díaz",
      "Marcos Ruiz",
    ]);
    expect(sesion.usuario.cuenta.propietario.email).toBe("ana@ucp.edu.ar");
  });

  it("cada usuario tiene a los otros tres en su agenda", () => {
    sesion.listarUsuarios().forEach((usuario) => {
      sesion.cambiarUsuario(usuario.email);
      const agendados = sesion.usuario.agenda.listar();

      expect(agendados).toHaveLength(3);
      expect(agendados.some((c) => c.igualA(usuario))).toBe(false);
    });
  });

  it("arma las bandejas de Ana con correos reales entre las cuentas", () => {
    expect(sesion.coleccion("Entrada").map((c) => c.asunto)).toEqual([
      "Examen final de Paradigmas",
      "Reunión de proyecto",
      "Entrega del TP",
      "Consulta sobre el examen",
    ]);
    expect(
      sesion.estadisticas.contarNoLeidos(sesion.coleccion("Entrada")),
    ).toBe(3);
    expect(sesion.coleccion("Favoritos").map((c) => c.asunto)).toEqual([
      "Reunión de proyecto",
    ]);
    expect(sesion.coleccion("Enviados").map((c) => c.asunto)).toEqual([
      "Bienvenidos",
    ]);
    expect(sesion.coleccion("Borradores").map((c) => c.asunto)).toEqual([
      "Resumen de la reunión",
    ]);
  });

  it("lo que escribe cada usuario queda leído y las copias llegan sin leer", () => {
    const escritos = [
      ...sesion.coleccion("Enviados"),
      ...sesion.coleccion("Borradores"),
    ];
    expect(escritos.every((c) => c.leido)).toBe(true);

    sesion.cambiarUsuario("marcos@gmail.com");
    expect(sesion.coleccion("Entrada").map((c) => c.asunto)).toEqual([
      "Examen final de Paradigmas",
      "Bienvenidos",
    ]);
    expect(sesion.coleccion("Entrada").every((c) => !c.leido)).toBe(true);
  });

  it("Ana tiene 2 filtros registrados y un grupo con sus contactos", () => {
    const { filtros, grupos, agenda } = sesion.usuario;

    expect(filtros.listar().map((f) => f.nombre)).toEqual([
      "Correos de la UCP",
      "Correos académicos importantes",
    ]);
    expect(grupos.get("Compañeros de TP")?.miembros()).toEqual(agenda.listar());
  });
});

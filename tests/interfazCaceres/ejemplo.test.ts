import { Correo } from "../../src/Correo";
import { Organizacion } from "../../interfazCaceres/Organizacion";
import { cargarEjemplo } from "../../interfazCaceres/ejemplo";

// Guía: los datos de la demostración se arman solo con operaciones existentes.
describe("ejemplo (datos de la demostración)", () => {
  const asuntos = (correos: Correo[]) => correos.map((c) => c.asunto);
  let org: Organizacion;

  beforeEach(() => {
    org = new Organizacion();
    cargarEjemplo(org);
  });

  it("registra a los cuatro usuarios sin elegir ninguno", () => {
    expect(org.usuarios().map((c) => c.nombreCompleto)).toEqual([
      "Ana Pérez",
      "Luis Gómez",
      "Sofía Díaz",
      "Marcos Ruiz",
    ]);
    expect(org.hayUsuario()).toBe(false);
  });

  it("el directorio tiene a los usuarios y a un contacto sin cuenta", () => {
    const secretaria = org.directorio.consultar("secretaria@ucp.edu.ar");

    expect(org.directorio.listar()).toHaveLength(5);
    expect(secretaria?.nombreCompleto).toBe("Secretaría Académica");
    expect(org.tieneCuenta(secretaria!)).toBe(false);
  });

  it("arma el tablero de Ana con correos en las cuatro bandejas", () => {
    org.entrarComo("ana@ucp.edu.ar");

    expect(asuntos(org.bandeja("Entrada"))).toEqual([
      "Examen final de Paradigmas",
      "Reunión de proyecto",
      "Entrega del TP",
      "Consulta sobre el examen",
    ]);
    expect(org.estadisticas.contarNoLeidos(org.bandeja("Entrada"))).toBe(3);
    expect(asuntos(org.bandeja("Borradores"))).toEqual([
      "Resumen de la reunión",
    ]);
    expect(asuntos(org.bandeja("Enviados"))).toEqual([
      "Bienvenidos al tablero",
    ]);
    expect(asuntos(org.bandeja("Eliminados"))).toEqual([
      "Promoción de un curso",
    ]);
    expect(asuntos(org.cuenta.obtenerFavoritos())).toEqual([
      "Reunión de proyecto",
    ]);
  });

  it("lo escrito queda leído y las copias llegan sin leer", () => {
    org.entrarComo("ana@ucp.edu.ar");
    const escritos = [...org.bandeja("Enviados"), ...org.bandeja("Borradores")];
    expect(escritos.every((c) => c.leido)).toBe(true);

    org.entrarComo("marcos@gmail.com");
    expect(asuntos(org.bandeja("Entrada"))).toEqual([
      "Examen final de Paradigmas",
      "Bienvenidos al tablero",
    ]);
    expect(org.bandeja("Entrada").every((c) => !c.leido)).toBe(true);
  });

  it("Ana tiene dos carpetas y hay una lista compartida", () => {
    const carpetas = org.carpetasDe("ana@ucp.edu.ar").listar();
    const equipo = org.listas.get("Equipo del TP");

    expect(carpetas.map((c) => c.nombre)).toEqual([
      "Correos de la UCP",
      "Pendientes de revisión",
    ]);
    expect(equipo?.miembros().map((c) => c.email)).toEqual([
      "luis@gmail.com",
      "sofia@ucp.edu.ar",
      "marcos@gmail.com",
    ]);
  });
});

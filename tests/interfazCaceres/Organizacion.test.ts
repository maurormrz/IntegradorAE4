import { Contacto } from "../../src/Contacto";
import { Correo } from "../../src/Correo";
import { Organizacion } from "../../interfazCaceres/Organizacion";
import { BANDEJAS } from "../../interfazCaceres/bandejas";

// Guía: Organizacion es el estado de la interfaz de Cáceres. Hay un servidor,
// un directorio y listas compartidas; cada usuario tiene su cuenta y sus carpetas.
describe("Organizacion (estado de la interfaz)", () => {
  let org: Organizacion;

  beforeEach(() => {
    org = new Organizacion();
  });

  describe("usuarios", () => {
    it("registrar crea la cuenta y suma a la persona al directorio", () => {
      const cuenta = org.registrarUsuario("Ana Pérez", "ana@ucp.edu.ar");

      expect(org.servidor.cuentaDe(cuenta.propietario)).toBe(cuenta);
      expect(org.directorio.listar()).toEqual([cuenta.propietario]);
      expect(org.usuarios()).toEqual([cuenta.propietario]);
    });

    it("no repite en el directorio a alguien que ya estaba agendado", () => {
      org.directorio.agregar(new Contacto("Ana P.", "ana@ucp.edu.ar"));

      org.registrarUsuario("Ana Pérez", "ana@ucp.edu.ar");

      expect(org.directorio.listar()).toHaveLength(1);
    });

    it("usa las validaciones del dominio", () => {
      org.registrarUsuario("Ana Pérez", "ana@ucp.edu.ar");

      expect(() => org.registrarUsuario("Otra Ana", "ANA@ucp.edu.ar")).toThrow(
        "ana@ucp.edu.ar ya está registrado",
      );
      expect(() => org.registrarUsuario("Luis", "luis@")).toThrow(
        "El formato del email no es válido",
      );
      expect(org.usuarios()).toHaveLength(1);
      expect(org.directorio.listar()).toHaveLength(1);
    });

    it("pide elegir un usuario antes de usar una cuenta", () => {
      expect(org.hayUsuario()).toBe(false);
      expect(() => org.cuenta).toThrow("Primero elegí con qué usuario entrar");
      expect(() => org.entrarComo("nadie@gmail.com")).toThrow(
        "No hay una cuenta con ese email",
      );
    });

    it("entrar como un usuario activa su cuenta y sus propias carpetas", () => {
      org.registrarUsuario("Ana Pérez", "ana@ucp.edu.ar");
      const luis = org.registrarUsuario("Luis Gómez", "luis@gmail.com");

      org.entrarComo("luis@gmail.com");

      expect(org.hayUsuario()).toBe(true);
      expect(org.cuenta).toBe(luis);
      expect(org.filtros).toBe(org.carpetasDe("luis@gmail.com"));
      expect(org.filtros).not.toBe(org.carpetasDe("ana@ucp.edu.ar"));
    });

    it("distingue a los contactos con cuenta de los que no tienen", () => {
      const ana = org.registrarUsuario("Ana Pérez", "ana@ucp.edu.ar");
      const externa = new Contacto("Secretaría", "secretaria@ucp.edu.ar");

      expect(org.tieneCuenta(ana.propietario)).toBe(true);
      expect(org.tieneCuenta(externa)).toBe(false);
    });
  });

  describe("bandejas", () => {
    it("da cada bandeja en el orden del tablero y dice dónde está un correo", () => {
      const ana = org.registrarUsuario("Ana Pérez", "ana@ucp.edu.ar");
      org.entrarComo("ana@ucp.edu.ar");
      const borrador = ana.crearBorrador({ asunto: "Borrador" });
      const enviado = ana.crearBorrador({
        asunto: "Para mí",
        destinatarios: [ana.propietario],
      });
      ana.enviar(enviado);
      const recibido = ana.entrada.correos[0];
      const eliminado = ana.crearBorrador({ asunto: "Viejo" });
      ana.eliminar(eliminado);

      expect(BANDEJAS).toEqual([
        "Entrada",
        "Borradores",
        "Enviados",
        "Eliminados",
      ]);
      expect(org.bandeja("Entrada")).toEqual([recibido]);
      expect(org.bandeja("Borradores")).toEqual([borrador]);
      expect(org.bandeja("Enviados")).toEqual([enviado]);
      expect(org.bandeja("Eliminados")).toEqual([eliminado]);
      expect(org.ubicacion(recibido)).toBe("Entrada");
      expect(org.ubicacion(eliminado)).toBe("Eliminados");
      expect(org.ubicacion(new Correo({ asunto: "Suelto" }))).toBeUndefined();
    });
  });

  describe("listas de distribución", () => {
    it("crea listas compartidas con nombre único", () => {
      const lista = org.crearLista("  Equipo del TP  ");

      expect(lista.nombre).toBe("Equipo del TP");
      expect(org.listas.get("Equipo del TP")).toBe(lista);
      expect(() => org.crearLista("Equipo del TP")).toThrow(
        "Ya existe una lista con ese nombre",
      );
      expect(() => org.crearLista("   ")).toThrow(
        "Escribí un nombre para la lista",
      );
    });
  });
});

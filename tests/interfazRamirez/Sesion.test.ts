import { Sesion } from "../../interfazRamirez/Sesion";

// Guía: Sesion es el estado de la interfaz. No tiene lógica de correo propia,
// solo recuerda los usuarios y cuál está activo, y delega en src/.
describe("Sesion (estado de la interfaz)", () => {
  let sesion: Sesion;

  beforeEach(() => {
    sesion = new Sesion();
  });

  describe("usuarios", () => {
    it("pide registrar un usuario antes de usar la cuenta", () => {
      expect(() => sesion.usuario).toThrow("Primero registrá un usuario");
    });

    it("el primero queda activo, con su cuenta, agenda, filtros y grupos", () => {
      sesion.registrarUsuario("Ana Pérez", "ana@ucp.edu.ar");
      sesion.registrarUsuario("Luis Gómez", "luis@gmail.com");

      const { cuenta, agenda, filtros, grupos } = sesion.usuario;
      expect(cuenta.propietario.email).toBe("ana@ucp.edu.ar");
      expect(agenda.listar()).toEqual([]);
      expect(filtros.listar()).toEqual([]);
      expect(grupos.size).toBe(0);
      expect(sesion.listarUsuarios().map((c) => c.email)).toEqual([
        "ana@ucp.edu.ar",
        "luis@gmail.com",
      ]);
    });

    it("usa las validaciones del dominio al registrar", () => {
      sesion.registrarUsuario("Ana Pérez", "ana@ucp.edu.ar");

      expect(() =>
        sesion.registrarUsuario("Otra Ana", "ANA@ucp.edu.ar"),
      ).toThrow("ana@ucp.edu.ar ya está registrado");
      expect(() => sesion.registrarUsuario("Luis", "luis@")).toThrow(
        "El formato del email no es válido",
      );
      expect(sesion.listarUsuarios()).toHaveLength(1);
    });

    it("cambia de usuario y avisa si no existe", () => {
      sesion.registrarUsuario("Ana Pérez", "ana@ucp.edu.ar");
      const luis = sesion.registrarUsuario("Luis Gómez", "luis@gmail.com");

      sesion.cambiarUsuario("luis@gmail.com");
      expect(sesion.usuario).toBe(luis);

      expect(() => sesion.cambiarUsuario("nadie@gmail.com")).toThrow(
        "Ese usuario no existe",
      );
      expect(sesion.usuario).toBe(luis);
    });
  });

  describe("colecciones", () => {
    it("devuelve cada bandeja del usuario actual y su vista de favoritos", () => {
      const ana = sesion.registrarUsuario("Ana Pérez", "ana@ucp.edu.ar");
      const { cuenta } = ana;
      const borrador = cuenta.crearBorrador({ asunto: "Borrador" });
      const enviado = cuenta.crearBorrador({
        asunto: "Para mí",
        destinatarios: [cuenta.propietario],
      });
      cuenta.enviar(enviado);
      const recibido = cuenta.entrada.correos[0];
      recibido.marcarFavorito();

      expect(sesion.coleccion("Entrada")).toEqual([recibido]);
      expect(sesion.coleccion("Enviados")).toEqual([enviado]);
      expect(sesion.coleccion("Borradores")).toEqual([borrador]);
      expect(sesion.coleccion("Favoritos")).toEqual([recibido]);

      cuenta.eliminar(borrador);
      expect(sesion.coleccion("Eliminados")).toEqual([borrador]);
    });
  });

  describe("grupos", () => {
    it("crea grupos con nombre único para el usuario actual", () => {
      sesion.registrarUsuario("Ana Pérez", "ana@ucp.edu.ar");

      const grupo = sesion.crearGrupo("  Compañeros  ");

      expect(grupo.nombre).toBe("Compañeros");
      expect(sesion.usuario.grupos.get("Compañeros")).toBe(grupo);
      expect(() => sesion.crearGrupo("Compañeros")).toThrow(
        "Ya existe un grupo con ese nombre",
      );
      expect(() => sesion.crearGrupo("   ")).toThrow(
        "Escribí un nombre para el grupo",
      );
    });
  });
});

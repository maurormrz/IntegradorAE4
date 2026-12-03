import { Agenda } from "../src/Agenda";
import { Contacto } from "../src/Contacto";
import { Correo } from "../src/Correo";
import { Estadisticas } from "../src/Estadisticas";
import { GestorCorreos } from "../src/GestorCorreos";
import { GestorFiltros } from "../src/GestorFiltros";
import { ServidorCorreo } from "../src/ServidorCorreo";
import { EnvioGrupal } from "../src/adicionales/EnvioGrupal";

// Lo que la interfaz guarda de cada usuario; la lógica sigue en src/
export interface Usuario {
  readonly cuenta: GestorCorreos;
  readonly agenda: Agenda;
  readonly filtros: GestorFiltros;
  readonly grupos: Map<string, EnvioGrupal>; // nombre del grupo -> grupo
}

// Las cuatro bandejas más la vista especial de favoritos
export type NombreBandeja =
  "Entrada" | "Enviados" | "Borradores" | "Eliminados";
export type NombreColeccion = NombreBandeja | "Favoritos";

// Estado de la interfaz: qué usuarios hay y cuál está usando el sistema.
// No usa el DOM, así que se prueba con Jest como el resto del proyecto.
export class Sesion {
  readonly servidor = new ServidorCorreo();
  readonly estadisticas = new Estadisticas();
  private readonly usuarios = new Map<string, Usuario>(); // email -> usuario
  private actual?: Usuario;

  // El servidor valida el email y que no se repita
  registrarUsuario(nombre: string, email: string): Usuario {
    const cuenta = this.servidor.registrar(new Contacto(nombre, email));
    const usuario: Usuario = {
      cuenta,
      agenda: new Agenda(),
      filtros: new GestorFiltros(),
      grupos: new Map(),
    };
    this.usuarios.set(cuenta.propietario.email, usuario);
    if (!this.actual) {
      this.actual = usuario; // el primero queda activo
    }
    return usuario;
  }

  cambiarUsuario(email: string): void {
    const usuario = this.usuarios.get(email);
    if (!usuario) {
      throw new Error("Ese usuario no existe");
    }
    this.actual = usuario;
  }

  get usuario(): Usuario {
    if (!this.actual) {
      throw new Error("Primero registrá un usuario");
    }
    return this.actual;
  }

  listarUsuarios(): Contacto[] {
    return [...this.usuarios.values()].map((u) => u.cuenta.propietario);
  }

  // Correos de una bandeja del usuario actual, o su vista de favoritos
  coleccion(nombre: NombreColeccion): Correo[] {
    const { cuenta } = this.usuario;
    if (nombre === "Favoritos") {
      return cuenta.obtenerFavoritos();
    }
    const bandejas = {
      Entrada: cuenta.entrada,
      Enviados: cuenta.enviados,
      Borradores: cuenta.borradores,
      Eliminados: cuenta.eliminados,
    };
    return bandejas[nombre].correos;
  }

  // EnvioGrupal no guarda una lista de grupos: la interfaz los recuerda
  crearGrupo(nombre: string): EnvioGrupal {
    const limpio = nombre.trim();
    const { grupos } = this.usuario;
    if (limpio === "") {
      throw new Error("Escribí un nombre para el grupo");
    }
    if (grupos.has(limpio)) {
      throw new Error("Ya existe un grupo con ese nombre");
    }
    const grupo = new EnvioGrupal(limpio);
    grupos.set(limpio, grupo);
    return grupo;
  }
}

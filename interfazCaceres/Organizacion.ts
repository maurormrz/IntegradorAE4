import { Agenda } from "../src/Agenda";
import { Contacto } from "../src/Contacto";
import { Correo } from "../src/Correo";
import { Estadisticas } from "../src/Estadisticas";
import { GestorCorreos } from "../src/GestorCorreos";
import { GestorFiltros } from "../src/GestorFiltros";
import { ServidorCorreo } from "../src/ServidorCorreo";
import { EnvioGrupal } from "../src/adicionales/EnvioGrupal";
import { BANDEJAS, NombreBandeja } from "./bandejas";

// La organización: un servidor, un directorio y listas que comparten todos.
// Cada usuario tiene su cuenta y sus carpetas inteligentes (filtros).
// No usa el DOM, así que se prueba con Jest como el resto del proyecto.
export class Organizacion {
  readonly servidor = new ServidorCorreo();
  readonly directorio = new Agenda();
  readonly listas = new Map<string, EnvioGrupal>(); // nombre -> lista
  readonly estadisticas = new Estadisticas();
  private readonly cuentas = new Map<string, GestorCorreos>(); // email -> cuenta
  private readonly carpetas = new Map<string, GestorFiltros>(); // email -> filtros
  private activa?: GestorCorreos;

  // El servidor valida el email y que no se repita; después entra al directorio
  registrarUsuario(nombre: string, email: string): GestorCorreos {
    const contacto = new Contacto(nombre, email);
    const cuenta = this.servidor.registrar(contacto);
    if (!this.directorio.consultar(contacto.email)) {
      this.directorio.agregar(contacto);
    }
    this.cuentas.set(contacto.email, cuenta);
    this.carpetas.set(contacto.email, new GestorFiltros());
    return cuenta;
  }

  entrarComo(email: string): void {
    const cuenta = this.cuentas.get(email);
    if (!cuenta) {
      throw new Error("No hay una cuenta con ese email");
    }
    this.activa = cuenta;
  }

  hayUsuario(): boolean {
    return this.activa !== undefined;
  }

  get cuenta(): GestorCorreos {
    if (!this.activa) {
      throw new Error("Primero elegí con qué usuario entrar");
    }
    return this.activa;
  }

  // Las carpetas del usuario que entró
  get filtros(): GestorFiltros {
    return this.carpetasDe(this.cuenta.propietario.email);
  }

  carpetasDe(email: string): GestorFiltros {
    return this.carpetas.get(email)!; // cada cuenta registrada tiene las suyas
  }

  usuarios(): Contacto[] {
    return [...this.cuentas.values()].map((cuenta) => cuenta.propietario);
  }

  // En el directorio también puede haber gente de afuera, sin cuenta
  tieneCuenta(contacto: Contacto): boolean {
    return this.cuentas.has(contacto.email);
  }

  // Los correos de una bandeja del usuario: cada Bandeja sabe su nombre
  bandeja(nombre: NombreBandeja): Correo[] {
    const { entrada, borradores, enviados, eliminados } = this.cuenta;
    return [entrada, borradores, enviados, eliminados]
      .filter((bandeja) => bandeja.nombre === nombre)
      .flatMap((bandeja) => bandeja.correos);
  }

  // En qué bandeja del usuario está un correo (undefined si en ninguna)
  ubicacion(correo: Correo): NombreBandeja | undefined {
    return BANDEJAS.find((nombre) => this.bandeja(nombre).includes(correo));
  }

  // EnvioGrupal no guarda una lista de listas: la organización las recuerda
  crearLista(nombre: string): EnvioGrupal {
    const limpio = nombre.trim();
    if (limpio === "") {
      throw new Error("Escribí un nombre para la lista");
    }
    if (this.listas.has(limpio)) {
      throw new Error("Ya existe una lista con ese nombre");
    }
    const lista = new EnvioGrupal(limpio);
    this.listas.set(limpio, lista);
    return lista;
  }
}

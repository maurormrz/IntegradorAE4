import { Contacto } from "../../src/Contacto";
import { Correo } from "../../src/Correo";
import { Condiciones, armarFiltro } from "../../interfazRamirez/armarFiltro";

// Guía: armarFiltro convierte el formulario de la interfaz en un Filtro,
// combinando los predicados que ya existen con and, or y not.
describe("armarFiltro (filtro personalizado desde el formulario)", () => {
  const ana = new Contacto("Ana Pérez", "ana@ucp.edu.ar");
  const luis = new Contacto("Luis Gómez", "luis@gmail.com");
  const sinCondiciones: Condiciones = {
    dominio: "",
    asunto: "",
    cuerpo: "",
    soloNoLeidos: false,
    soloFavoritos: false,
    operador: "AND",
    negar: false,
  };
  const examenUcp = new Correo({
    asunto: "Examen final",
    cuerpo: "Es el lunes",
    remitente: ana,
  });
  const fiesta = new Correo({
    asunto: "Fiesta",
    cuerpo: "Es el sábado",
    remitente: luis,
  });

  it("con Y (AND) el correo tiene que cumplir todas las condiciones", () => {
    const filtro = armarFiltro("UCP con examen", {
      ...sinCondiciones,
      dominio: "ucp.edu.ar",
      asunto: "examen",
    });

    expect(filtro.nombre).toBe("UCP con examen");
    expect(filtro.coincide(examenUcp)).toBe(true);
    expect(filtro.coincide(fiesta)).toBe(false);
  });

  it("con O (OR) alcanza con que cumpla una", () => {
    const filtro = armarFiltro("Examen o sábado", {
      ...sinCondiciones,
      asunto: "examen",
      cuerpo: "sábado",
      operador: "OR",
    });

    expect(filtro.coincide(examenUcp)).toBe(true);
    expect(filtro.coincide(fiesta)).toBe(true);
  });

  it("negar invierte el resultado (NOT) y acepta el dominio con @", () => {
    const filtro = armarFiltro("Fuera de la UCP", {
      ...sinCondiciones,
      dominio: "@UCP.edu.ar",
      negar: true,
    });

    expect(filtro.coincide(examenUcp)).toBe(false);
    expect(filtro.coincide(fiesta)).toBe(true);
  });

  it("es dinámico: refleja los cambios de leído y favorito", () => {
    const correo = new Correo({ asunto: "Aviso", remitente: luis });
    const filtro = armarFiltro("Favoritos sin leer", {
      ...sinCondiciones,
      soloNoLeidos: true,
      soloFavoritos: true,
    });

    expect(filtro.coincide(correo)).toBe(false);
    correo.marcarFavorito();
    expect(filtro.coincide(correo)).toBe(true);
    correo.marcarComoLeido();
    expect(filtro.coincide(correo)).toBe(false);
  });

  it("pide un nombre y al menos una condición", () => {
    expect(() =>
      armarFiltro("   ", { ...sinCondiciones, asunto: "examen" }),
    ).toThrow("Escribí un nombre para el filtro");
    expect(() => armarFiltro("Vacío", sinCondiciones)).toThrow(
      "Elegí al menos una condición",
    );
  });
});

import { Contacto } from "../../src/Contacto";
import { Correo } from "../../src/Correo";
import { CAMPOS, Regla, armarCarpeta } from "../../interfazCaceres/reglas";

// Guía: una carpeta inteligente se arma con reglas. Cada regla usa un
// predicado existente (y se puede negar sola); se combinan con Y u O.
describe("reglas (constructor de carpetas inteligentes)", () => {
  const ana = new Contacto("Ana Pérez", "ana@ucp.edu.ar");
  const luis = new Contacto("Luis Gómez", "luis@gmail.com");
  const regla = (campo: string, valor = "", negar = false): Regla => ({
    campo,
    valor,
    negar,
  });
  const filaVacia = regla("");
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

  it("ofrece los campos que puede mirar una regla", () => {
    expect(Object.keys(CAMPOS)).toEqual([
      "Dominio del remitente",
      "Asunto contiene",
      "Mensaje contiene",
      "No leído",
      "Favorito",
    ]);
  });

  it("con Y se tienen que cumplir todas; las filas vacías no cuentan", () => {
    const carpeta = armarCarpeta(
      "Exámenes UCP",
      [
        regla("Dominio del remitente", "ucp.edu.ar"),
        regla("Asunto contiene", "examen"),
        filaVacia,
      ],
      "AND",
    );

    expect(carpeta.nombre).toBe("Exámenes UCP");
    expect(carpeta.coincide(examenUcp)).toBe(true);
    expect(carpeta.coincide(fiesta)).toBe(false);
  });

  it("con O alcanza con que se cumpla una", () => {
    const carpeta = armarCarpeta(
      "Examen o sábado",
      [regla("Asunto contiene", "examen"), regla("Mensaje contiene", "sábado")],
      "OR",
    );

    expect(carpeta.coincide(examenUcp)).toBe(true);
    expect(carpeta.coincide(fiesta)).toBe(true);
  });

  it("cada regla se puede negar por separado (NO)", () => {
    const carpeta = armarCarpeta(
      "UCP sin exámenes",
      [
        regla("Dominio del remitente", "@UCP.edu.ar"),
        regla("Asunto contiene", "examen", true),
      ],
      "AND",
    );
    const avisoUcp = new Correo({ asunto: "Aviso", remitente: ana });

    expect(carpeta.coincide(avisoUcp)).toBe(true);
    expect(carpeta.coincide(examenUcp)).toBe(false);
    expect(carpeta.coincide(fiesta)).toBe(false);
  });

  it("es dinámica: refleja los cambios de leído y favorito", () => {
    const correo = new Correo({ asunto: "Aviso", remitente: luis });
    const carpeta = armarCarpeta(
      "Favoritos sin leer",
      [regla("No leído"), regla("Favorito")],
      "AND",
    );

    expect(carpeta.coincide(correo)).toBe(false);
    correo.marcarFavorito();
    expect(carpeta.coincide(correo)).toBe(true);
    correo.marcarComoLeido();
    expect(carpeta.coincide(correo)).toBe(false);
  });

  it("explica qué falta: el nombre, alguna regla o el texto de una regla", () => {
    expect(() => armarCarpeta("  ", [regla("Favorito")], "AND")).toThrow(
      "Escribí un nombre para la carpeta",
    );
    expect(() => armarCarpeta("Vacía", [filaVacia], "AND")).toThrow(
      "Elegí al menos una regla",
    );
    expect(() =>
      armarCarpeta("Sin texto", [regla("Asunto contiene", "  ")], "AND"),
    ).toThrow('La regla "Asunto contiene" necesita un texto');
  });
});

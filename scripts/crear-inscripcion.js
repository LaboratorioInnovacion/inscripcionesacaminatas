const {
  conectarBaseDatos,
  desconectarBaseDatos,
} = require("../src/config/base-datos");
const { Inscripcion } = require("../src/modelos/inscripcion");

async function main() {
  try {
    await conectarBaseDatos();
    //el metodo create de Mongoose se utiliza para crear un nuevo documento en la colección de inscripciones,
    //  pasando un objeto con los campos requeridos
    const inscripcion = await Inscripcion.create({
      participante: "Martina Ríos",
      recorrido: "Sendero del arroyo",
      fecha: "2026-10-17",
      lugares: 2,
    });
    console.log("Inscripción guardada. _id:", inscripcion._id.toString());
  } finally {
    await desconectarBaseDatos();
  }
}

main().catch((error) => {
  console.error("No se pudo crear la inscripción:", error.name);
  if (error.errors) {
    console.error("Campos a revisar:", Object.keys(error.errors).join(", "));
  }
  process.exitCode = 1;
});

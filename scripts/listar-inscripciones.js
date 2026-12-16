const {
  conectarBaseDatos,
  desconectarBaseDatos,
} = require("../src/config/base-datos");
const { Inscripcion } = require("../src/modelos/inscripcion");

async function main() {
  try {
    await conectarBaseDatos();
    const inscripciones = await Inscripcion.find({});
    console.table(
      inscripciones.map((inscripcion) => ({
        id: inscripcion._id.toString(),
        participante: inscripcion.participante,
        recorrido: inscripcion.recorrido,
        fecha: inscripcion.fecha,
        lugares: inscripcion.lugares,
      })),
    );
    console.log("Total de inscripciones:", inscripciones.length);
  } finally {
    await desconectarBaseDatos();
  }
}

main().catch((error) => {
  console.error("No se pudieron consultar las inscripciones:", error.name);
  process.exitCode = 1;
});
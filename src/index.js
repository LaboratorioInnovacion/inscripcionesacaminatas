const { leerConfiguracion } = require("./config/entorno");
const {
  conectarBaseDatos,
  desconectarBaseDatos,
} = require("./config/base-datos");
const {
  crearServicioInscripcionesMongo,
} = require("./servicios/inscripciones-mongo");
const { Usuario } = require("./modelos/usuario");
const { crearApp } = require("./crear-app");

async function main() {
  const { puerto, formatoRegistro } = leerConfiguracion();
  await conectarBaseDatos();
  await Usuario.init();
  const servicioInscripciones = crearServicioInscripcionesMongo();
  
  const app = crearApp({ servicioInscripciones, formatoRegistro });
  const servidor = app.listen(puerto, () => {
    console.log(`Aplicación disponible en http://localhost:${puerto}`);
  });
  let cerrando = false;
  function cerrar() {
    if (cerrando) return;
    cerrando = true;
    servidor.close(async () => {
      try {
        await desconectarBaseDatos();
      } catch (error) {
        console.error("Error al cerrar:", error.name);
        process.exitCode = 1;
      }
    });
  }
  process.once("SIGINT", cerrar);
  process.once("SIGTERM", cerrar);
  servidor.on("error", (error) => {
    console.error("No se pudo escuchar el puerto:", error.code);
    process.exitCode = 1;
    desconectarBaseDatos().catch((fallo) => {
      console.error("Error al cerrar:", fallo.name);
    });
  });
}
main().catch(async (error) => {
  console.error("No se pudo iniciar la aplicación:", error.name);
  console.error("Revisar entorno, DNS, red, acceso de Atlas y puerto.");
  process.exitCode = 1;
  try {
    await desconectarBaseDatos();
  } catch (fallo) {
    console.error("Error al cerrar:", fallo.name);
  }
});

// const { leerConfiguracion } = require("./config/entorno");
// const { crearServicioInscripciones } = require("./servicios/inscripciones");
// const { crearApp } = require("./app");
// const iniciales = [
//   {
//     id: 1,
//     participante: "Martina Ríos",
//     recorrido: "Sendero del arroyo",
//     fecha: "2026-09-19",
//     lugares: 2,
//   },
//   {
//     id: 2,
//     participante: "Diego Luna",
//     recorrido: "Mirador del bosque",
//     fecha: "2026-09-20",
//     lugares: 1,
//   },
// ];
// try {
//   const { puerto, formatoRegistro } = leerConfiguracion();
//   const servicioInscripciones = crearServicioInscripciones(iniciales);
//   const app = crearApp({ servicioInscripciones, formatoRegistro });
//   app.listen(puerto, () =>
//     console.log(`Disponible en http://localhost:${puerto}`),
//   );
// } catch (error) {
//   console.error("No se pudo iniciar la aplicación:", error);
//   process.exitCode;
// }
// const { leerConfiguracion } = require("./configuracion");
// const { crearServicioInscripciones } = require("./servicios/inscripciones");
// const { crearApp } = require("./app");

// const iniciales = [
//   {
//     id: 1,
//     participante: "Martina Ríos",
//     recorrido: "Sendero del arroyo",
//     fecha: "2026-09-19",
//     lugares: 2,
//   },
//   {
//     id: 2,
//     participante: "Diego Luna",
//     recorrido: "Mirador del bosque",
//     fecha: "2026-09-20",
//     lugares: 1,
//   },
// ];

// try {
//   const { puerto, formatoRegistro } = leerConfiguracion();
//   const servicioInscripciones = crearServicioInscripciones(iniciales);
//   // crearApp es una función que recibe un objeto con vos parametros: servicioInscripciones
//   //  y formatoRegistro que se utilizan para configurar la aplicación Express.
//   //  Devuelve una instancia de la aplicación configurada con rutas, middleware y vistas.
//   const app = crearApp({ servicioInscripciones, formatoRegistro });

//   app.listen(puerto, () => {
//     console.log(`Disponible en http://localhost:${puerto}`);
//   });
// } catch (error) {
//   console.error("No se pudo iniciar la aplicación:", error);
//   process.exitCode = 1;
// }

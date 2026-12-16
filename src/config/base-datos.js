const mongoose = require("mongoose");
const dns = require("node:dns");
// URI quiere decir identificador uniforme de recursos,
//  y es la cadena de conexión que se utiliza para conectarse a la base de datos MongoDB
const { leerUriMongo } = require("./entorno");
// Configura los servidores DNS para resolver nombres de dominio, utilizando servidores públicos de Google y Cloudflare
dns.setServers(["8.8.8.8", "1.1.1.1"]);
//los metodos de moongoose nos sirven para conectar y desconectar la base de datos MongoDB
// para operaciones de lectura y escritura de documentos en la base de datos
// los metodos crud, create(), find(), findOne(), updateOne(), deleteOne() y otros, requieren que la conexión esté activa
async function conectarBaseDatos() {
  // Conecta a la base de datos MongoDB utilizando la URI obtenida de la configuración del entorno
  await mongoose.connect(leerUriMongo(), {
    // Establece un tiempo de espera de 5000 ms para la selección del servidor
    serverSelectionTimeoutMS: 5000,
  });
}
async function desconectarBaseDatos() {
  //metodo para desconectar la conexión con la base de datos MongoDB
  await mongoose.disconnect();
}
module.exports = { conectarBaseDatos, desconectarBaseDatos };

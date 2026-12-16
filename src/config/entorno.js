//reenombramos entorno = process.env para que sea más claro que estamos leyendo las variables de entorno
function leerConfiguracion(entorno = process.env) {
  const puerto = Number(entorno.PORT ?? 3000);
  if (!Number.isInteger(puerto) || puerto < 1 || puerto > 65535) {
    throw new Error("PORT debe ser un entero entre 1 y 65535");
  }
  const formatoRegistro =
    //si el entorno es producción, se utiliza el formato de registro "combined", de lo contrario, se utiliza "dev"
    entorno.NODE_ENV === "production" ? "combined" : "dev";
  return { puerto, formatoRegistro };
}
function leerUriMongo(entorno = process.env) {
  const uri = entorno.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error("Falta MONGODB_URI en el entorno.");
  }
  if (!uri.startsWith("mongodb://") && !uri.startsWith("mongodb+srv://")) {
    throw new Error(
      "MONGODB_URI debe comenzar con mongodb:// o mongodb+srv://.",
    );
  }
  return uri;
}
module.exports = { leerConfiguracion, leerUriMongo };

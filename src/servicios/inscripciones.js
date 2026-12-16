function crearServicioInscripciones(datosIniciales) {
  const inscripciones = [...datosIniciales];

  function listar() {
    return [...inscripciones];
  }

  function contar() {
    return inscripciones.length;
  }

  function crear(datosValidados) {
    const ultimoId = inscripciones.reduce(
      (mayor, inscripcion) => Math.max(mayor, inscripcion.id),
      0,
    );
    const nueva = { id: ultimoId + 1, ...datosValidados };
    inscripciones.push(nueva);
    return nueva;
  }

  return { listar, contar, crear };
}

module.exports = { crearServicioInscripciones };
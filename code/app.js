//ACLARACION IMPORTANTE: EL CODIGO FUE HECHO TOTALMENTE POR UNA IA, POR
// MOTIVOS DE DESCONOCIMIENTO SOBRE EL TEMA DE GEOLOCALIZACION

// Activa el modo estricto de JavaScript.
"use strict";

// =====================================================
// 1. VARIABLES GENERALES
// =====================================================

// Guarda el mapa de Google.
let mapa;

// Guarda la ventana informativa.
let ventanaInformacion;

// Almacena las instituciones del archivo JSON.
let instituciones = [];

// Permite actualizar los marcadores desde el buscador.
let actualizarMarcadores = null;

// Herramienta para localizar colonias, comunidades y municipios.
let geocodificador = null;

// Evita búsquedas geográficas repetidas mientras se escribe.
let temporizadorBusqueda = null;
// Declara una variable para guardar el valor.
let numeroBusqueda = 0;

// Ubicación actual del usuario.
let ubicacionUsuario = null;

// Marcador que identifica al usuario.
let marcadorUsuario = null;

// Clase de los marcadores avanzados de Google Maps.
let AdvancedMarkerElementClass = null;

// =====================================================
// CONFIGURACIÓN DEL CALCULADOR DE DISTANCIAS
// =====================================================

// Declara una variable para guardar el valor.
const velocidadesTransporte = {
  // Continúa la expresión o colección anterior.
  moto: 35,
  // Continúa la expresión o colección anterior.
  carro: 30,
  // Continúa la expresión o colección anterior.
  camion: 20,
  // Continúa la instrucción anterior.
  pie: 5,
  // Cierra el bloque o la llamada anterior.
};

// =====================================================
// CALCULADOR DE DISTANCIAS Y TIEMPOS
// =====================================================

// Define una función reutilizable.
function calcularDistancia(lat1, lon1, lat2, lon2) {
  // Declara una variable para guardar el valor.
  const radioTierra = 6371;

  // Declara una variable para guardar el valor.
  const diferenciaLat =
    // Usa el valor de pi para convertir grados a radianes.
    ((lat2 - lat1) * Math.PI) / 180;

  // Declara una variable para guardar el valor.
  const diferenciaLon =
    // Usa el valor de pi para convertir grados a radianes.
    ((lon2 - lon1) * Math.PI) / 180;

  // Declara una variable para guardar el valor.
  const a =
    // Calcula el seno del ángulo.
    Math.sin(diferenciaLat / 2) ** 2 +
    // Calcula el coseno del ángulo.
    Math.cos((lat1 * Math.PI) / 180) *
      // Calcula el coseno del ángulo.
      Math.cos((lat2 * Math.PI) / 180) *
      // Calcula el seno del ángulo.
      Math.sin(diferenciaLon / 2) ** 2;

  // Declara una variable para guardar el valor.
  const distancia =
    // Continúa la instrucción anterior.
    2 *
    radioTierra *
    // Calcula el ángulo de la distancia.
    Math.atan2(
      // Calcula la raíz cuadrada del valor.
      Math.sqrt(a),
      // Calcula la raíz cuadrada del valor.
      Math.sqrt(1 - a),
      // Cierra el bloque o la llamada anterior.
    );

  // Devuelve el valor o resultado de la función.
  return distancia;
  // Cierra el bloque o la llamada anterior.
}

// =====================================================
// CALCULAR TIEMPO SEGÚN EL TRANSPORTE
// =====================================================

// Define una función reutilizable.
function calcularTiempoTransporte(distancia, velocidad) {
  // Comprueba una condición antes de continuar.
  if (velocidad <= 0 || distancia < 0) {
    // Devuelve el valor o resultado de la función.
    return null;
    // Cierra el bloque o la llamada anterior.
  }

  // Multiplicador para aproximar que las rutas
  // no siempre son líneas rectas.
  const factorRuta = 1.35;

  // Declara una variable para guardar el valor.
  const distanciaEstimada =
    // Continúa la instrucción anterior.
    distancia * factorRuta;

  // Declara una variable para guardar el valor.
  const tiempoHoras =
    // Continúa la instrucción anterior.
    distanciaEstimada / velocidad;

  // Declara una variable para guardar el valor.
  const tiempoMinutos =
    // Continúa la instrucción anterior.
    tiempoHoras * 60;

  // Devuelve el valor o resultado de la función.
  return Math.max(1, Math.ceil(tiempoMinutos));
  // Cierra el bloque o la llamada anterior.
}

// =====================================================
// OBTENER TODOS LOS TIEMPOS DE UNA INSTITUCIÓN
// =====================================================

// Define una función reutilizable.
function obtenerTiemposInstitucion(institucion) {
  // Comprueba una condición antes de continuar.
  if (!ubicacionUsuario || !institucion.ubicacion) {
    // Devuelve el valor o resultado de la función.
    return null;
    // Cierra el bloque o la llamada anterior.
  }

  // Declara una variable para guardar el valor.
  const latitud =
    // Convierte el valor a número.
    Number(institucion.ubicacion.lat);

  // Declara una variable para guardar el valor.
  const longitud =
    // Convierte el valor a número.
    Number(institucion.ubicacion.lng);

  // Comprueba una condición antes de continuar.
  if (
    // Comprueba que el valor sea un número finito.
    !Number.isFinite(latitud) ||
    // Comprueba que el valor sea un número finito.
    !Number.isFinite(longitud)
    // Continúa la instrucción anterior.
  ) {
    // Devuelve el valor o resultado de la función.
    return null;
    // Cierra el bloque o la llamada anterior.
  }

  // Calcula la distancia entre dos coordenadas.
  const distancia = calcularDistancia(
    // Continúa la expresión o colección anterior.
    ubicacionUsuario.lat,
    // Continúa la expresión o colección anterior.
    ubicacionUsuario.lng,
    // Continúa la expresión o colección anterior.
    latitud,
    // Continúa la instrucción anterior.
    longitud,
    // Cierra el bloque o la llamada anterior.
  );

  // Devuelve el valor o resultado de la función.
  return {
    // Continúa la expresión o colección anterior.
    distancia: distancia.toFixed(2),

    // Calcula el tiempo estimado según la velocidad.
    moto: calcularTiempoTransporte(
      // Continúa la expresión o colección anterior.
      distancia,
      // Continúa la instrucción anterior.
      velocidadesTransporte.moto,
      // Continúa la expresión o colección anterior.
    ),

    // Calcula el tiempo estimado según la velocidad.
    carro: calcularTiempoTransporte(
      // Continúa la expresión o colección anterior.
      distancia,
      // Continúa la instrucción anterior.
      velocidadesTransporte.carro,
      // Continúa la expresión o colección anterior.
    ),

    // Calcula el tiempo estimado según la velocidad.
    camion: calcularTiempoTransporte(
      // Continúa la expresión o colección anterior.
      distancia,
      // Continúa la instrucción anterior.
      velocidadesTransporte.camion,
      // Continúa la expresión o colección anterior.
    ),

    // Calcula el tiempo estimado según la velocidad.
    pie: calcularTiempoTransporte(
      // Continúa la expresión o colección anterior.
      distancia,
      // Continúa la instrucción anterior.
      velocidadesTransporte.pie,
      // Continúa la instrucción anterior.
    ),
    // Cierra el bloque o la llamada anterior.
  };
  // Cierra el bloque o la llamada anterior.
}

// =====================================================
// 2. ELEMENTOS HTML
// =====================================================

// Obtiene desde el HTML el elemento identificado.
const campoBusqueda = document.getElementById("busqueda");
// Obtiene desde el HTML el elemento identificado.
const botonBuscar = document.getElementById("btnBuscar");
// Obtiene desde el HTML el elemento identificado.
const panelResultados = document.getElementById("resultados");
// Obtiene desde el HTML el elemento identificado.
const estadoMapa = document.getElementById("estado-mapa");
// Declara una variable para guardar el valor.
const botonMiUbicacion =
  // Obtiene desde el HTML el elemento identificado.
  document.getElementById("btnMiUbicacion");

// Declara una variable para guardar el valor.
const estadoUbicacion =
  // Obtiene desde el HTML el elemento identificado.
  document.getElementById("estado-ubicacion");

// =====================================================
// 3. NORMALIZAR TEXTO
// =====================================================

// Elimina diferencias entre mayúsculas y minúsculas
// y permite buscar palabras aunque no tengan acentos.
function normalizarTexto(texto) {
  // Devuelve el valor o resultado de la función.
  return (
    String(texto || "")
      // Descompone el texto para separar sus acentos.
      .normalize("NFD")
      // Elimina o reemplaza partes del texto.
      .replace(/[\u0300-\u036f]/g, "")
      // Convierte el texto a minúsculas.
      .toLowerCase()
      // Elimina espacios al inicio y al final.
      .trim()
  );
  // Cierra el bloque o la llamada anterior.
}

// =====================================================
// 4. CARGAR INSTITUCIONES DESDE EL JSON
// =====================================================

// Define una función asincrónica.
async function cargarInstituciones() {
  // Inicia un bloque que intenta ejecutar el código.
  try {
    // Solicita datos al servidor.
    const respuesta = await fetch(
      // Continúa la instrucción anterior.
      "./datos/instituciones_queretaro.json",
      // Cierra el bloque o la llamada anterior.
    );

    // Comprueba una condición antes de continuar.
    if (!respuesta.ok) {
      // Genera un error para detener el flujo.
      throw new Error(
        // Continúa la instrucción anterior.
        "No se pudo cargar el archivo JSON.",
        // Cierra el bloque o la llamada anterior.
      );
      // Cierra el bloque o la llamada anterior.
    }

    // Convierte la respuesta HTTP en datos JavaScript.
    const datos = await respuesta.json();

    // Comprueba una condición antes de continuar.
    if (!Array.isArray(datos)) {
      // Genera un error para detener el flujo.
      throw new Error(
        // Continúa la instrucción anterior.
        "El archivo JSON no contiene una lista válida.",
        // Cierra el bloque o la llamada anterior.
      );
      // Cierra el bloque o la llamada anterior.
    }

    // Asigna el valor calculado a la variable.
    instituciones = datos;

    // Muestra información de seguimiento en la consola.
    console.log(
      // Continúa la expresión o colección anterior.
      "Instituciones cargadas:",
      // Continúa la instrucción anterior.
      instituciones.length,
      // Cierra el bloque o la llamada anterior.
    );

    // Devuelve el valor o resultado de la función.
    return instituciones;

    // Cierra el bloque o la llamada anterior.
  } catch (error) {
    // Muestra el error ocurrido en la consola.
    console.error(
      // Continúa la expresión o colección anterior.
      "Error al cargar instituciones:",
      // Continúa la instrucción anterior.
      error,
      // Cierra el bloque o la llamada anterior.
    );

    // Cierra la colección.
    instituciones = [];

    // Comprueba una condición antes de continuar.
    if (panelResultados) {
      // Asigna el texto visible en el elemento.
      panelResultados.textContent =
        // Continúa la instrucción anterior.
        "No fue posible cargar las instituciones.";
      // Cierra el bloque o la llamada anterior.
    }

    // Comprueba una condición antes de continuar.
    if (estadoMapa) {
      // Asigna el texto visible en el elemento.
      estadoMapa.textContent =
        // Continúa la instrucción anterior.
        "Error al cargar los datos.";
      // Cierra el bloque o la llamada anterior.
    }

    // Devuelve el valor o resultado de la función.
    return [];
    // Cierra el bloque o la llamada anterior.
  }

  // Cierra el bloque o la llamada anterior.
}

// =====================================================
// 5. CONFIGURACIÓN DE COLORES POR NIVEL EDUCATIVO
// =====================================================

// Declara una variable para guardar el valor.
const estilosNiveles = {
  // Continúa la instrucción anterior.
  primaria: {
    // Continúa la expresión o colección anterior.
    letra: "P",
    // Continúa la instrucción anterior.
    color: "#2563EB",
    // Cierra el bloque o la llamada anterior.
  },

  // Continúa la instrucción anterior.
  secundaria: {
    // Continúa la expresión o colección anterior.
    letra: "S",
    // Continúa la instrucción anterior.
    color: "#16A34A",
    // Cierra el bloque o la llamada anterior.
  },

  // Continúa la instrucción anterior.
  bachillerato: {
    // Continúa la expresión o colección anterior.
    letra: "B",
    // Continúa la instrucción anterior.
    color: "#9333EA",
    // Cierra el bloque o la llamada anterior.
  },

  // Continúa la instrucción anterior.
  universidad: {
    // Continúa la expresión o colección anterior.
    letra: "U",
    // Continúa la instrucción anterior.
    color: "#EA580C",
    // Cierra el bloque o la llamada anterior.
  },

  // Continúa la instrucción anterior.
  otros: {
    // Continúa la expresión o colección anterior.
    letra: "O",
    // Continúa la instrucción anterior.
    color: "#64748B",
    // Cierra el bloque o la llamada anterior.
  },
  // Cierra el bloque o la llamada anterior.
};

// =====================================================
// 6. IDENTIFICAR EL NIVEL EDUCATIVO
// =====================================================

// Define una función reutilizable.
function obtenerEstiloNivel(nivel) {
  // Convierte el texto a una forma comparable.
  const nivelTexto = normalizarTexto(nivel);

  // Comprueba una condición antes de continuar.
  if (nivelTexto.includes("primaria")) {
    // Devuelve el valor o resultado de la función.
    return estilosNiveles.primaria;
    // Cierra el bloque o la llamada anterior.
  }

  // Comprueba una condición antes de continuar.
  if (nivelTexto.includes("secundaria")) {
    // Devuelve el valor o resultado de la función.
    return estilosNiveles.secundaria;
    // Cierra el bloque o la llamada anterior.
  }

  // Comprueba una condición antes de continuar.
  if (
    // Comprueba si el texto contiene el término.
    nivelTexto.includes("bachillerato") ||
    // Comprueba si el texto contiene el término.
    nivelTexto.includes("preparatoria")
    // Continúa la instrucción anterior.
  ) {
    // Devuelve el valor o resultado de la función.
    return estilosNiveles.bachillerato;
    // Cierra el bloque o la llamada anterior.
  }

  // Comprueba una condición antes de continuar.
  if (
    // Comprueba si el texto contiene el término.
    nivelTexto.includes("universidad") ||
    // Comprueba si el texto contiene el término.
    nivelTexto.includes("superior")
    // Continúa la instrucción anterior.
  ) {
    // Devuelve el valor o resultado de la función.
    return estilosNiveles.universidad;
    // Cierra el bloque o la llamada anterior.
  }

  // Devuelve el valor o resultado de la función.
  return estilosNiveles.otros;
  // Cierra el bloque o la llamada anterior.
}

// =====================================================
// 7. CREAR EL MARCADOR PERSONALIZADO
// =====================================================

// Define una función reutilizable.
function crearIconoMarcador(estilo) {
  // Crea un nuevo elemento HTML.
  const icono = document.createElement("div");

  // Asigna el texto visible en el elemento.
  icono.textContent = estilo.letra;

  // Aplica una propiedad visual al elemento.
  icono.style.width = "34px";
  // Aplica una propiedad visual al elemento.
  icono.style.height = "34px";
  // Aplica una propiedad visual al elemento.
  icono.style.backgroundColor = estilo.color;
  // Aplica una propiedad visual al elemento.
  icono.style.color = "#FFFFFF";
  // Aplica una propiedad visual al elemento.
  icono.style.border = "2px solid white";
  // Aplica una propiedad visual al elemento.
  icono.style.borderRadius = "50%";
  // Aplica una propiedad visual al elemento.
  icono.style.display = "flex";
  // Aplica una propiedad visual al elemento.
  icono.style.alignItems = "center";
  // Aplica una propiedad visual al elemento.
  icono.style.justifyContent = "center";
  // Aplica una propiedad visual al elemento.
  icono.style.fontWeight = "bold";
  // Aplica una propiedad visual al elemento.
  icono.style.fontSize = "15px";
  // Aplica una propiedad visual al elemento.
  icono.style.boxShadow =
    // Continúa la instrucción anterior.
    "0 2px 5px rgba(0,0,0,0.35)";

  // Devuelve el valor o resultado de la función.
  return icono;
  // Cierra el bloque o la llamada anterior.
}

// =====================================================
// CALCULAR DISTANCIA ENTRE DOS UBICACIONES
// =====================================================

// Define una función reutilizable.
function calcularDistanciaKm(lat1, lon1, lat2, lon2) {
  // Declara una variable para guardar el valor.
  const radioTierra = 6371;

  // Declara una variable para guardar el valor.
  const diferenciaLat =
    // Usa el valor de pi para convertir grados a radianes.
    ((lat2 - lat1) * Math.PI) / 180;

  // Declara una variable para guardar el valor.
  const diferenciaLon =
    // Usa el valor de pi para convertir grados a radianes.
    ((lon2 - lon1) * Math.PI) / 180;

  // Declara una variable para guardar el valor.
  const a =
    // Calcula el seno del ángulo.
    Math.sin(diferenciaLat / 2) ** 2 +
    // Calcula el coseno del ángulo.
    Math.cos((lat1 * Math.PI) / 180) *
      // Calcula el coseno del ángulo.
      Math.cos((lat2 * Math.PI) / 180) *
      // Calcula el seno del ángulo.
      Math.sin(diferenciaLon / 2) ** 2;

  // Declara una variable para guardar el valor.
  const distancia =
    // Continúa la instrucción anterior.
    2 *
    radioTierra *
    // Calcula la raíz cuadrada del valor.
    Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  // Devuelve el valor o resultado de la función.
  return distancia;
  // Cierra el bloque o la llamada anterior.
}

// =====================================================
// BUSCAR INSTITUCIONES CERCANAS
// =====================================================

// Define una función reutilizable.
function buscarInstitucionesCercanas(lat, lng) {
  // Declara una variable para guardar el valor.
  const radioBusqueda = 10;

  // Devuelve el valor o resultado de la función.
  return (
    instituciones
      // Filtra los elementos que cumplen la condición.
      .filter((institucion) => {
        // Comprueba una condición antes de continuar.
        if (!institucion.ubicacion) {
          // Devuelve el valor o resultado de la función.
          return false;
          // Cierra el bloque o la llamada anterior.
        }

        // Declara una variable para guardar el valor.
        const latitud =
          // Convierte el valor a número.
          Number(institucion.ubicacion.lat);

        // Declara una variable para guardar el valor.
        const longitud =
          // Convierte el valor a número.
          Number(institucion.ubicacion.lng);

        // Comprueba una condición antes de continuar.
        if (
          // Comprueba que el valor sea un número finito.
          !Number.isFinite(latitud) ||
          // Comprueba que el valor sea un número finito.
          !Number.isFinite(longitud)
          // Continúa la instrucción anterior.
        ) {
          // Devuelve el valor o resultado de la función.
          return false;
          // Cierra el bloque o la llamada anterior.
        }

        // Calcula la distancia entre dos coordenadas.
        const distancia = calcularDistanciaKm(
          // Continúa la expresión o colección anterior.
          lat,
          // Continúa la expresión o colección anterior.
          lng,
          // Continúa la expresión o colección anterior.
          latitud,
          // Continúa la instrucción anterior.
          longitud,
          // Cierra el bloque o la llamada anterior.
        );

        // Asigna el valor calculado a la variable.
        institucion.distanciaUsuario = distancia;

        // Devuelve el valor o resultado de la función.
        return distancia <= radioBusqueda;

        // Cierra el bloque o la llamada anterior.
      })
      // Ordena los elementos según la comparación.
      .sort(
        (a, b) =>
          // Continúa la instrucción anterior.
          a.distanciaUsuario - b.distanciaUsuario,
        // Cierra el bloque o la llamada anterior.
      )
  );
  // Cierra el bloque o la llamada anterior.
}

// =====================================================
// 8. BÚSQUEDA FLEXIBLE DE INSTITUCIONES Y UBICACIONES
// =====================================================

// Convierte abreviaturas comunes en términos comparables.
function normalizarTerminoBusqueda(termino) {
  // Declara una variable para guardar el valor.
  const equivalencias = {
    // Continúa la expresión o colección anterior.
    qro: "queretaro",
    // Continúa la expresión o colección anterior.
    queretaro: "queretaro",
    // Continúa la expresión o colección anterior.
    mex: "mexico",
    // Continúa la instrucción anterior.
    mx: "mexico",
    // Cierra el bloque o la llamada anterior.
  };

  // Devuelve el valor o resultado de la función.
  return equivalencias[termino] || termino;
  // Cierra el bloque o la llamada anterior.
}

// Obtiene las iniciales de un nombre.
// Ejemplo: "Universidad Tecnológica" -> "ut".
function obtenerSiglas(nombre) {
  // Devuelve el valor o resultado de la función.
  return (
    normalizarTexto(nombre)
      // Divide el texto en partes.
      .split(/\s+/)
      // Filtra los elementos que cumplen la condición.
      .filter(Boolean)
      // Transforma cada elemento de la colección.
      .map((palabra) => palabra[0])
      // Une las partes en una sola cadena.
      .join("")
  );
  // Cierra el bloque o la llamada anterior.
}

// Comprueba si un término aparece en los datos o en las siglas.
function terminoCoincide(termino, textoCompleto, siglas) {
  // Comprueba una condición antes de continuar.
  if (textoCompleto.includes(termino)) {
    // Devuelve el valor o resultado de la función.
    return true;
    // Cierra el bloque o la llamada anterior.
  }

  // Permite buscar "UT" para "Universidad Tecnológica".
  return termino.length >= 2 && siglas.startsWith(termino);
  // Cierra el bloque o la llamada anterior.
}

// Busca instituciones relacionadas con todas o la mayoría
// de las palabras de la consulta.
function buscarInstituciones(texto) {
  // Convierte el texto a una forma comparable.
  const terminosOriginales = normalizarTexto(texto)
    // Divide el texto en partes.
    .split(/[\s,;]+/)
    // Filtra los elementos que cumplen la condición.
    .filter(Boolean);

  // "México" es contexto nacional y "Qro" se equipara con Querétaro.
  const terminos = [
    ...new Set(
      // Continúa la instrucción anterior.
      terminosOriginales
        // Convierte abreviaturas a términos completos.
        .map(normalizarTerminoBusqueda)
        // Filtra los elementos que cumplen la condición.
        .filter((termino) => !["mexico"].includes(termino)),
      // Cierra la colección.
    ),
  ];

  // Comprueba una condición antes de continuar.
  if (terminos.length === 0) {
    // Devuelve el valor o resultado de la función.
    return instituciones;
    // Cierra el bloque o la llamada anterior.
  }

  // Transforma cada elemento de la colección.
  const resultados = instituciones.map((institucion) => {
    // Declara una variable para guardar el valor.
    const campos = [
      // Continúa la expresión o colección anterior.
      institucion.nombre,
      // Continúa la expresión o colección anterior.
      institucion.municipio,
      // Continúa la expresión o colección anterior.
      institucion.localidad,
      // Continúa la expresión o colección anterior.
      institucion.direccion,
      // Continúa la expresión o colección anterior.
      institucion.nivel,
      // Continúa la expresión o colección anterior.
      institucion.cct,
      // Continúa la instrucción anterior.
      institucion.tipoCentro,
      // Cierra el bloque o la llamada anterior.
    ];

    // Convierte el texto a una forma comparable.
    const textoCompleto = normalizarTexto(campos.join(" "));
    // Obtiene las iniciales del nombre.
    const siglas = obtenerSiglas(institucion.nombre || "");

    // Filtra los elementos que cumplen la condición.
    const encontrados = terminos.filter(
      (termino) =>
        // Comprueba si el término coincide con los datos.
        terminoCoincide(termino, textoCompleto, siglas),
      // Continúa la instrucción anterior.
    ).length;

    // Devuelve el valor o resultado de la función.
    return {
      // Continúa la expresión o colección anterior.
      institucion,
      // Continúa la expresión o colección anterior.
      puntuacion: encontrados / terminos.length,
      // Continúa la instrucción anterior.
      encontrados,
      // Cierra el bloque o la llamada anterior.
    };
    // Cierra el bloque o la llamada anterior.
  });

  // Primero muestra coincidencias con todos los términos.
  // Si no hay, acepta coincidencias parciales razonables.
  const exactos = resultados.filter(
    (resultado) =>
      // Asigna el valor calculado a la variable.
      resultado.encontrados === terminos.length,
    // Cierra el bloque o la llamada anterior.
  );

  // Declara una variable para guardar el valor.
  const seleccionados =
    exactos.length > 0
      ? // Continúa la instrucción anterior.
        exactos
      : // Filtra los elementos que cumplen la condición.
        resultados.filter(
          (resultado) =>
            // Selecciona el valor máximo.
            resultado.puntuacion >= Math.max(0.5, 1 / terminos.length),
          // Cierra el bloque o la llamada anterior.
        );

  // Devuelve el valor o resultado de la función.
  return (
    seleccionados
      // Ordena los elementos según la comparación.
      .sort((a, b) => b.puntuacion - a.puntuacion)
      // Transforma cada elemento de la colección.
      .map((resultado) => resultado.institucion)
  );
  // Cierra el bloque o la llamada anterior.
}

// Centra el mapa en las instituciones encontradas.
function centrarMapaEnInstituciones(lista) {
  // Comprueba una condición antes de continuar.
  if (!mapa || !window.google || !google.maps) {
    // Devuelve el valor o resultado de la función.
    return false;
    // Cierra el bloque o la llamada anterior.
  }

  // Declara una variable para guardar el valor.
  const ubicaciones = lista
    // Filtra los elementos que cumplen la condición.
    .filter((institucion) => institucion.ubicacion)
    // Transforma cada elemento de la colección.
    .map((institucion) => ({
      // Convierte el valor a número.
      lat: Number(institucion.ubicacion.lat),
      // Convierte el valor a número.
      lng: Number(institucion.ubicacion.lng),
      // Cierra el bloque o la llamada anterior.
    }))
    // Filtra los elementos que cumplen la condición.
    .filter(
      (ubicacion) =>
        // Comprueba que el valor sea un número finito.
        Number.isFinite(ubicacion.lat) &&
        // Comprueba que el valor sea un número finito.
        Number.isFinite(ubicacion.lng),
      // Cierra el bloque o la llamada anterior.
    );

  // Comprueba una condición antes de continuar.
  if (ubicaciones.length === 0) {
    // Devuelve el valor o resultado de la función.
    return false;
    // Cierra el bloque o la llamada anterior.
  }

  // Comprueba una condición antes de continuar.
  if (ubicaciones.length === 1) {
    // Centra el mapa en las coordenadas indicadas.
    mapa.setCenter(ubicaciones[0]);
    // Define el nivel de acercamiento del mapa.
    mapa.setZoom(16);
    // Devuelve el valor o resultado de la función.
    return true;
    // Cierra el bloque o la llamada anterior.
  }

  // Crea el área que contendrá todas las ubicaciones.
  const limites = new google.maps.LatLngBounds();

  // Recorre cada elemento de la colección.
  ubicaciones.forEach((ubicacion) => {
    // Completa la llamada a la función.
    limites.extend(ubicacion);
    // Cierra el bloque o la llamada anterior.
  });

  // Ajusta el mapa para mostrar los límites indicados.
  mapa.fitBounds(limites, 60);

  // Evita que una búsqueda muy amplia aleje demasiado el mapa.
  google.maps.event.addListenerOnce(mapa, "bounds_changed", () => {
    // Comprueba una condición antes de continuar.
    if (mapa.getZoom() > 16) {
      // Define el nivel de acercamiento del mapa.
      mapa.setZoom(16);
      // Cierra el bloque o la llamada anterior.
    }
    // Cierra el bloque o la llamada anterior.
  });

  // Devuelve el valor o resultado de la función.
  return true;
  // Cierra el bloque o la llamada anterior.
}

// Busca una colonia, comunidad, rancho o municipio con Google.
async function localizarZonaEnGoogle(texto, idBusqueda) {
  // Comprueba una condición antes de continuar.
  if (!geocodificador || !mapa || !texto.trim()) {
    // Devuelve el valor o resultado de la función.
    return false;
    // Cierra el bloque o la llamada anterior.
  }

  // Inicia un bloque que intenta ejecutar el código.
  try {
    // Solicita a Google las coordenadas de la zona.
    const respuesta = await geocodificador.geocode({
      // Continúa la expresión o colección anterior.
      address: texto + ", México",
      // Continúa la instrucción anterior.
      componentRestrictions: {
        // Continúa la instrucción anterior.
        country: "MX",
        // Cierra el bloque o la llamada anterior.
      },
      // Continúa la instrucción anterior.
      region: "MX",
      // Cierra el bloque o la llamada anterior.
    });

    // Ignora respuestas de búsquedas anteriores.
    if (idBusqueda !== numeroBusqueda) {
      // Devuelve el valor o resultado de la función.
      return false;
      // Cierra el bloque o la llamada anterior.
    }

    // Comprueba una condición antes de continuar.
    if (!respuesta.results || respuesta.results.length === 0) {
      // Devuelve el valor o resultado de la función.
      return false;
      // Cierra el bloque o la llamada anterior.
    }

    // Declara una variable para guardar el valor.
    const lugar = respuesta.results[0];
    // Declara una variable para guardar el valor.
    const geometria = lugar.geometry;

    // Comprueba una condición antes de continuar.
    if (geometria.viewport) {
      // Ajusta el mapa para mostrar los límites indicados.
      mapa.fitBounds(geometria.viewport);
      // Cierra el bloque o la llamada anterior.
    } else {
      // Centra el mapa en las coordenadas indicadas.
      mapa.setCenter(geometria.location);
      // Define el nivel de acercamiento del mapa.
      mapa.setZoom(15);
      // Cierra el bloque o la llamada anterior.
    }

    // Comprueba una condición antes de continuar.
    if (estadoMapa) {
      // Asigna el texto visible en el elemento.
      estadoMapa.textContent =
        // Continúa la instrucción anterior.
        "Ubicación encontrada: " + lugar.formatted_address;
      // Cierra el bloque o la llamada anterior.
    }

    // Devuelve el valor o resultado de la función.
    return true;

    // Cierra el bloque o la llamada anterior.
  } catch (error) {
    // Muestra el error ocurrido en la consola.
    console.error("Error al localizar la zona:", error);
    // Devuelve el valor o resultado de la función.
    return false;
    // Cierra el bloque o la llamada anterior.
  }
  // Cierra el bloque o la llamada anterior.
}

// Ejecuta la búsqueda completa.
async function ejecutarBusqueda() {
  // Declara una variable para guardar el valor.
  const idBusqueda = ++numeroBusqueda;
  // Elimina espacios al inicio y al final.
  const textoOriginal = campoBusqueda.value.trim();
  // Convierte el texto a una forma comparable.
  const texto = normalizarTexto(textoOriginal);

  // Comprueba una condición antes de continuar.
  if (instituciones.length === 0) {
    // Asigna el texto visible en el elemento.
    panelResultados.textContent =
      // Continúa la instrucción anterior.
      "Las instituciones todavía se están cargando.";
    // Devuelve el valor o resultado de la función.
    return;
    // Cierra el bloque o la llamada anterior.
  }

  // Declara una variable para guardar el valor.
  const coincidencias =
    texto === ""
      ? // Continúa la instrucción anterior.
        instituciones
      : // Busca instituciones que coincidan con la consulta.
        buscarInstituciones(textoOriginal);

  // Elimina el contenido anterior del elemento.
  panelResultados.replaceChildren();

  // Crea un nuevo elemento HTML.
  const contador = document.createElement("p");
  // Asigna el texto visible en el elemento.
  contador.textContent =
    // Continúa la instrucción anterior.
    "Instituciones encontradas: " + coincidencias.length;
  // Añade el elemento creado dentro de su contenedor.
  panelResultados.appendChild(contador);

  // Comprueba una condición antes de continuar.
  if (coincidencias.length === 0) {
    // Crea un nuevo elemento HTML.
    const mensaje = document.createElement("p");

    // Asigna el texto visible en el elemento.
    mensaje.textContent =
      // Continúa la instrucción anterior.
      "No se encontraron instituciones con esos términos. " +
      // Continúa la instrucción anterior.
      "Se intentará localizar la zona en el mapa.";

    // Añade el elemento creado dentro de su contenedor.
    panelResultados.appendChild(mensaje);

    // Cierra el bloque o la llamada anterior.
  } else {
    // Crear el contenedor del carrusel.
    const contenedorCarrusel = document.createElement("div");
    // Asigna la clase CSS del elemento.
    contenedorCarrusel.className = "contenedor-carrusel";

    // Crea un nuevo elemento HTML.
    const carrusel = document.createElement("div");
    // Asigna la clase CSS del elemento.
    carrusel.className = "carrusel-instituciones";

    // Crear tarjetas de instituciones.
    coincidencias.slice(0, 50).forEach((institucion, indice) => {
      // Crea un nuevo elemento HTML.
      const elemento = document.createElement("div");
      // Asigna la clase CSS del elemento.
      elemento.className = "tarjeta-institucion";

      // Crea un nuevo elemento HTML.
      const numero = document.createElement("p");
      // Asigna el texto visible en el elemento.
      numero.textContent =
        // Continúa la instrucción anterior.
        "Institución " +
        (indice + 1) +
        " de " +
        // Selecciona el valor mínimo.
        Math.min(coincidencias.length, 50);

      // Crea un nuevo elemento HTML.
      const nombre = document.createElement("h3");
      // Asigna el texto visible en el elemento.
      nombre.textContent =
        // Continúa la instrucción anterior.
        institucion.nombre || "Nombre no disponible";

      // Crea un nuevo elemento HTML.
      const municipio = document.createElement("p");
      // Asigna el texto visible en el elemento.
      municipio.textContent =
        // Continúa la instrucción anterior.
        "Municipio: " +
        // Completa la llamada a la función.
        (institucion.municipio || "No disponible");

      // Crea un nuevo elemento HTML.
      const nivel = document.createElement("p");
      // Asigna el texto visible en el elemento.
      nivel.textContent =
        // Completa la llamada a la función.
        "Nivel: " + (institucion.nivel || "No disponible");

      // Crea un nuevo elemento HTML.
      const cct = document.createElement("p");
      // Asigna el texto visible en el elemento.
      cct.textContent =
        // Completa la llamada a la función.
        "CCT: " + (institucion.cct || "No disponible");

      // Añade uno o más elementos al contenedor.
      elemento.append(
        // Continúa la expresión o colección anterior.
        numero,
        // Continúa la expresión o colección anterior.
        nombre,
        // Continúa la expresión o colección anterior.
        municipio,
        // Continúa la expresión o colección anterior.
        nivel,
        // Continúa la instrucción anterior.
        cct,
        // Cierra el bloque o la llamada anterior.
      );

      // Mostrar distancia y tiempos si existe ubicación del usuario.
      const tiempos = obtenerTiemposInstitucion(institucion);

      // Comprueba una condición antes de continuar.
      if (tiempos) {
        // Crea un nuevo elemento HTML.
        const distancia = document.createElement("p");
        // Asigna el texto visible en el elemento.
        distancia.textContent =
          // Continúa la instrucción anterior.
          "Distancia aproximada en línea recta: " +
          // Continúa la instrucción anterior.
          tiempos.distancia +
          " km";

        // Crea un nuevo elemento HTML.
        const tituloTiempos = document.createElement("h4");
        // Asigna el texto visible en el elemento.
        tituloTiempos.textContent =
          // Continúa la instrucción anterior.
          "Tiempos estimados de traslado";

        // Crea un nuevo elemento HTML.
        const listaTiempos = document.createElement("div");

        // Crea un nuevo elemento HTML.
        const moto = document.createElement("p");
        // Asigna el texto visible en el elemento.
        moto.textContent = "🏍️ Moto: " + tiempos.moto + " min";

        // Crea un nuevo elemento HTML.
        const carro = document.createElement("p");
        // Asigna el texto visible en el elemento.
        carro.textContent = "🚗 Carro: " + tiempos.carro + " min";

        // Crea un nuevo elemento HTML.
        const camion = document.createElement("p");
        // Asigna el texto visible en el elemento.
        camion.textContent = "🚌 Camión: " + tiempos.camion + " min";

        // Crea un nuevo elemento HTML.
        const pie = document.createElement("p");
        // Asigna el texto visible en el elemento.
        pie.textContent = "🚶 A pie: " + tiempos.pie + " min";

        // Añade uno o más elementos al contenedor.
        listaTiempos.append(moto, carro, camion, pie);

        // Añade uno o más elementos al contenedor.
        elemento.append(
          // Continúa la expresión o colección anterior.
          distancia,
          // Continúa la expresión o colección anterior.
          tituloTiempos,
          // Continúa la instrucción anterior.
          listaTiempos,
          // Cierra el bloque o la llamada anterior.
        );
        // Cierra el bloque o la llamada anterior.
      }

      // Botón para abrir Google Maps.
      const botonComoLlegar = document.createElement("button");

      // Asigna el texto visible en el elemento.
      botonComoLlegar.textContent = "📍 Cómo llegar";
      // Define el tipo del botón.
      botonComoLlegar.type = "button";

      // Registra una acción para responder al evento.
      botonComoLlegar.addEventListener("click", () => {
        // Comprueba una condición antes de continuar.
        if (!ubicacionUsuario) {
          // Muestra al usuario un aviso.
          alert("Primero debes permitir el acceso a tu ubicación.");
          // Devuelve el valor o resultado de la función.
          return;
          // Cierra el bloque o la llamada anterior.
        }

        // Comprueba una condición antes de continuar.
        if (!institucion.ubicacion) {
          // Muestra al usuario un aviso.
          alert("Esta institución no tiene coordenadas disponibles.");
          // Devuelve el valor o resultado de la función.
          return;
          // Cierra el bloque o la llamada anterior.
        }

        // Convierte el valor a número.
        const latitudDestino = Number(institucion.ubicacion.lat);
        // Convierte el valor a número.
        const longitudDestino = Number(institucion.ubicacion.lng);

        // Comprueba una condición antes de continuar.
        if (
          // Comprueba que el valor sea un número finito.
          !Number.isFinite(latitudDestino) ||
          // Comprueba que el valor sea un número finito.
          !Number.isFinite(longitudDestino)
          // Continúa la instrucción anterior.
        ) {
          // Muestra al usuario un aviso.
          alert("Las coordenadas de esta institución no son válidas.");
          // Devuelve el valor o resultado de la función.
          return;
          // Cierra el bloque o la llamada anterior.
        }

        // Declara una variable para guardar el valor.
        const origen =
          // Continúa la instrucción anterior.
          ubicacionUsuario.lat + "," + ubicacionUsuario.lng;

        // Declara una variable para guardar el valor.
        const destino =
          // Continúa la instrucción anterior.
          latitudDestino + "," + longitudDestino;

        // Declara una variable para guardar el valor.
        const urlGoogleMaps =
          // Asigna el valor calculado a la variable.
          "https://www.google.com/maps/dir/?api=1" +
          // Codifica el texto para usarlo en una URL.
          "&origin=" +
          encodeURIComponent(origen) +
          // Codifica el texto para usarlo en una URL.
          "&destination=" +
          encodeURIComponent(destino) +
          // Asigna el valor calculado a la variable.
          "&travelmode=driving";

        // Abre la dirección indicada en una nueva pestaña.
        window.open(
          // Continúa la expresión o colección anterior.
          urlGoogleMaps,
          // Continúa la expresión o colección anterior.
          "_blank",
          // Continúa la instrucción anterior.
          "noopener,noreferrer",
          // Cierra el bloque o la llamada anterior.
        );

        // Cierra el bloque o la llamada anterior.
      });

      // Añade el elemento creado dentro de su contenedor.
      elemento.appendChild(botonComoLlegar);

      // Añade el elemento creado dentro de su contenedor.
      carrusel.appendChild(elemento);
      // Cierra el bloque o la llamada anterior.
    });

    // Añade el elemento creado dentro de su contenedor.
    contenedorCarrusel.appendChild(carrusel);

    // Crear controles del carrusel.
    const controles = document.createElement("div");
    // Asigna la clase CSS del elemento.
    controles.className = "controles-carrusel";

    // Crea un nuevo elemento HTML.
    const botonAnterior = document.createElement("button");
    // Asigna el texto visible en el elemento.
    botonAnterior.textContent = "❮ Anterior";
    // Define el tipo del botón.
    botonAnterior.type = "button";

    // Crea un nuevo elemento HTML.
    const botonSiguiente = document.createElement("button");
    // Asigna el texto visible en el elemento.
    botonSiguiente.textContent = "Siguiente ❯";
    // Define el tipo del botón.
    botonSiguiente.type = "button";

    // Añade uno o más elementos al contenedor.
    controles.append(botonAnterior, botonSiguiente);
    // Añade el elemento creado dentro de su contenedor.
    contenedorCarrusel.appendChild(controles);

    // Añade el elemento creado dentro de su contenedor.
    panelResultados.appendChild(contenedorCarrusel);

    // Define una función reutilizable.
    function actualizarControles() {
      // Obtiene o compara la posición horizontal del carrusel.
      botonAnterior.disabled = carrusel.scrollLeft <= 0;

      // Activa o desactiva el botón según el estado.
      botonSiguiente.disabled =
        // Obtiene o compara la posición horizontal del carrusel.
        carrusel.scrollLeft + carrusel.clientWidth >=
        // Obtiene el ancho total desplazable del carrusel.
        carrusel.scrollWidth - 2;
      // Cierra el bloque o la llamada anterior.
    }

    // Registra una acción para responder al evento.
    botonAnterior.addEventListener("click", () => {
      // Desplaza el carrusel en la dirección indicada.
      carrusel.scrollBy({
        // Obtiene el ancho visible del carrusel.
        left: -carrusel.clientWidth,
        // Continúa la instrucción anterior.
        behavior: "smooth",
        // Cierra el bloque o la llamada anterior.
      });
      // Cierra el bloque o la llamada anterior.
    });

    // Registra una acción para responder al evento.
    botonSiguiente.addEventListener("click", () => {
      // Desplaza el carrusel en la dirección indicada.
      carrusel.scrollBy({
        // Obtiene el ancho visible del carrusel.
        left: carrusel.clientWidth,
        // Continúa la instrucción anterior.
        behavior: "smooth",
        // Cierra el bloque o la llamada anterior.
      });
      // Cierra el bloque o la llamada anterior.
    });

    // Registra una acción para responder al evento.
    carrusel.addEventListener("scroll", actualizarControles);

    // Actualiza el estado de los controles del carrusel.
    actualizarControles();

    // Comprueba una condición antes de continuar.
    if (coincidencias.length > 50) {
      // Crea un nuevo elemento HTML.
      const aviso = document.createElement("p");

      // Asigna el texto visible en el elemento.
      aviso.textContent =
        // Continúa la instrucción anterior.
        "Se muestran los primeros 50 resultados.";

      // Añade el elemento creado dentro de su contenedor.
      panelResultados.appendChild(aviso);
      // Cierra el bloque o la llamada anterior.
    }
    // Cierra el bloque o la llamada anterior.
  }

  const contenedorMapa = document.getElementById("mapa");
  const usaMapaAlternativo =
    contenedorMapa &&
    contenedorMapa.querySelector("iframe");

  // Comprueba una condición antes de continuar.
  if (!usaMapaAlternativo && actualizarMarcadores) {
    // Completa la llamada a la función.
    actualizarMarcadores(coincidencias);
    // Cierra el bloque o la llamada anterior.
  }

  // Actualiza el mapa alternativo cuando Google Maps no está disponible.
  actualizarMapaAlternativo(coincidencias, textoOriginal);

  // Si hay instituciones, centra el mapa en ellas.
  // Si no las hay, intenta localizar el texto como dirección o zona.
  const mapaCentrado =
    !usaMapaAlternativo && coincidencias.length > 0
      ? // Centra el mapa en las instituciones seleccionadas.
        centrarMapaEnInstituciones(coincidencias)
      : // Continúa la instrucción anterior.
        false;

  // Comprueba una condición antes de continuar.
  if (!usaMapaAlternativo && texto && !mapaCentrado) {
    // Declara una variable para guardar el valor.
    const zonaEncontrada =
      // Intenta localizar la zona mediante Google.
      await localizarZonaEnGoogle(textoOriginal, idBusqueda);

    // Comprueba una condición antes de continuar.
    if (!zonaEncontrada && idBusqueda === numeroBusqueda && estadoMapa) {
      // Asigna el texto visible en el elemento.
      estadoMapa.textContent =
        // Continúa la instrucción anterior.
        "No se pudo localizar esa búsqueda en México.";
      // Cierra el bloque o la llamada anterior.
    }
    // Cierra el bloque o la llamada anterior.
  }

  // Muestra información de seguimiento en la consola.
  console.log("Resultados encontrados:", coincidencias.length);
  // Cierra el bloque o la llamada anterior.
}

// =====================================================
// 9. EVENTOS DEL BUSCADOR
// =====================================================

// Busca mientras se escribe, con una pequeña pausa para no
// solicitar una geocodificación por cada tecla.
campoBusqueda.addEventListener("input", () => {
  // Cancela la espera programada.
  clearTimeout(temporizadorBusqueda);

  // Programa una acción después de una pausa.
  temporizadorBusqueda = setTimeout(() => {
    // Ejecuta la búsqueda y actualiza la interfaz.
    ejecutarBusqueda();
    // Cierra el bloque o la llamada anterior.
  }, 500);
  // Cierra el bloque o la llamada anterior.
});

// El botón ejecuta la búsqueda inmediatamente.
botonBuscar.addEventListener("click", () => {
  // Cancela la espera programada.
  clearTimeout(temporizadorBusqueda);
  // Ejecuta la búsqueda y actualiza la interfaz.
  ejecutarBusqueda();
  // Cierra el bloque o la llamada anterior.
});

// Permite buscar también al presionar Enter.
campoBusqueda.addEventListener("keydown", (evento) => {
  // Comprueba una condición antes de continuar.
  if (evento.key === "Enter") {
    // Cancela la espera programada.
    clearTimeout(temporizadorBusqueda);
    // Ejecuta la búsqueda y actualiza la interfaz.
    ejecutarBusqueda();
    // Cierra el bloque o la llamada anterior.
  }
  // Cierra el bloque o la llamada anterior.
});

// =====================================================
// 10. INICIALIZAR GOOGLE MAPS
// =====================================================

// Muestra el mapa alternativo si la API de Google Maps falla.
function mostrarMapaAlternativo() {
  const contenedor = document.getElementById("mapa");

  if (!contenedor || contenedor.querySelector("iframe")) {
    return;
  }

  contenedor.replaceChildren();

  const mapaAlternativo = document.createElement("iframe");
  mapaAlternativo.src =
    "https://www.google.com/maps?q=20.5888,-100.3899&z=13&output=embed";
  mapaAlternativo.title = "Mapa de Querétaro";
  mapaAlternativo.loading = "lazy";
  mapaAlternativo.style.width = "100%";
  mapaAlternativo.style.height = "100%";
  mapaAlternativo.style.border = "0";

  contenedor.appendChild(mapaAlternativo);

  if (estadoMapa) {
    estadoMapa.textContent = "Mapa alternativo listo.";
  }
}

// Actualiza el mapa alternativo con la búsqueda realizada.
function actualizarMapaAlternativo(listaInstituciones, textoConsulta) {
  const contenedor = document.getElementById("mapa");
  const mapaAlternativo = contenedor
    ? contenedor.querySelector("iframe")
    : null;

  if (!mapaAlternativo) {
    return;
  }

  let consulta = "20.5888,-100.3899";
  let acercamiento = 13;

  const institucion = listaInstituciones.find(
    (elemento) => elemento.ubicacion,
  );

  if (institucion) {
    const latitud = Number(institucion.ubicacion.lat);
    const longitud = Number(institucion.ubicacion.lng);

    if (
      Number.isFinite(latitud) &&
      Number.isFinite(longitud)
    ) {
      consulta = latitud + "," + longitud;
      acercamiento = listaInstituciones.length === 1 ? 16 : 14;
    }
  } else if (textoConsulta) {
    consulta = textoConsulta + ", México";
    acercamiento = 15;
  }

  mapaAlternativo.src =
    "https://www.google.com/maps?q=" +
    encodeURIComponent(consulta) +
    "&z=" +
    acercamiento +
    "&output=embed";

  if (estadoMapa) {
    estadoMapa.textContent =
      "Mapa alternativo actualizado.";
  }
}

// Asigna a window la función que inicia Google Maps.
window.inicializarMapa = async function () {
  // Inicia un bloque que intenta ejecutar el código.
  try {
    // Comprueba que Google Maps esté disponible.
    if (!window.google || !google.maps) {
      // Genera un error para detener el flujo.
      throw new Error(
        // Continúa la instrucción anterior.
        "Google Maps no está disponible.",
        // Cierra el bloque o la llamada anterior.
      );
      // Cierra el bloque o la llamada anterior.
    }

    // Busca el contenedor del mapa.
    const contenedor = document.getElementById("mapa");

    // Comprueba una condición antes de continuar.
    if (!contenedor) {
      // Genera un error para detener el flujo.
      throw new Error(
        // Continúa la instrucción anterior.
        "No se encontró el contenedor del mapa.",
        // Cierra el bloque o la llamada anterior.
      );
      // Cierra el bloque o la llamada anterior.
    }

    // Importa las herramientas necesarias.
    const { Map, InfoWindow } =
      // Espera a que termine la operación asincrónica.
      await google.maps.importLibrary("maps");

    // Declara una variable para guardar el valor.
    const { AdvancedMarkerElement } =
      // Espera a que termine la operación asincrónica.
      await google.maps.importLibrary("marker");

    // Asigna el valor calculado a la variable.
    AdvancedMarkerElementClass = AdvancedMarkerElement;

    // Centro inicial: Querétaro.
    const centro = {
      // Continúa la expresión o colección anterior.
      lat: 20.5888,
      // Continúa la instrucción anterior.
      lng: -100.3899,
      // Cierra el bloque o la llamada anterior.
    };

    // Crea el mapa.
    mapa = new Map(contenedor, {
      // Define el centro inicial del mapa.
      center: centro,

      // Define el acercamiento inicial del mapa.
      zoom: 13,

      // Indica el identificador visual del mapa.
      mapId: "DEMO_MAP_ID",

      // Indica el tipo de mapa que se mostrará.
      mapTypeId: "roadmap",
      // Cierra el bloque o la llamada anterior.
    });

    setTimeout(() => {
      if (contenedor.querySelector(".gm-err-container")) {
        mostrarMapaAlternativo();
      }
    }, 2500);

    // Carga las instituciones.
    await cargarInstituciones();

    // Si no se pudieron cargar los datos, termina.
    if (instituciones.length === 0) {
      // Devuelve el valor o resultado de la función.
      return;
      // Cierra el bloque o la llamada anterior.
    }

    // Crea una ventana informativa reutilizable.
    ventanaInformacion = new InfoWindow();

    // Guarda los marcadores actualmente visibles.
    let marcadores = [];

    // =================================================
    // 11. ACTUALIZAR LOS MARCADORES
    // =================================================

    // Asigna el valor calculado a la variable.
    actualizarMarcadores = function (
      // Continúa la instrucción anterior.
      listaInstituciones,
      // Continúa la instrucción anterior.
    ) {
      // Elimina los marcadores anteriores.
      marcadores.forEach((marcador) => {
        // Retira el marcador anterior del mapa.
        marcador.map = null;
        // Cierra el bloque o la llamada anterior.
      });

      // Cierra la colección.
      marcadores = [];

      // Limita los marcadores para evitar sobrecargar
      // el mapa cuando existen muchos resultados.
      const institucionesVisibles =
        // Selecciona una parte limitada de la colección.
        listaInstituciones.slice(0, 300);

      // Recorre las instituciones seleccionadas.
      institucionesVisibles.forEach((institucion) => {
        // Comprueba que existan coordenadas.
        if (!institucion.ubicacion) {
          // Devuelve el valor o resultado de la función.
          return;
          // Cierra el bloque o la llamada anterior.
        }

        // Declara una variable para guardar el valor.
        const lat = institucion.ubicacion.lat;
        // Declara una variable para guardar el valor.
        const lng = institucion.ubicacion.lng;

        // Comprueba una condición antes de continuar.
        if (
          // Asigna el valor calculado a la variable.
          lat === null ||
          // Asigna el valor calculado a la variable.
          lat === undefined ||
          // Asigna el valor calculado a la variable.
          lat === "" ||
          // Asigna el valor calculado a la variable.
          lng === null ||
          // Asigna el valor calculado a la variable.
          lng === undefined ||
          // Asigna el valor calculado a la variable.
          lng === ""
          // Continúa la instrucción anterior.
        ) {
          // Devuelve el valor o resultado de la función.
          return;
          // Cierra el bloque o la llamada anterior.
        }

        // Convierte el valor a número.
        const latitud = Number(lat);
        // Convierte el valor a número.
        const longitud = Number(lng);

        // Comprueba una condición antes de continuar.
        if (
          // Comprueba que el valor sea un número finito.
          !Number.isFinite(latitud) ||
          // Comprueba que el valor sea un número finito.
          !Number.isFinite(longitud)
          // Continúa la instrucción anterior.
        ) {
          // Devuelve el valor o resultado de la función.
          return;
          // Cierra el bloque o la llamada anterior.
        }

        // Define la ubicación del marcador.
        const ubicacion = {
          // Continúa la expresión o colección anterior.
          lat: latitud,
          // Continúa la instrucción anterior.
          lng: longitud,
          // Cierra el bloque o la llamada anterior.
        };

        // Obtiene el estilo según el nivel.
        const estilo = obtenerEstiloNivel(
          // Continúa la instrucción anterior.
          institucion.nivel,
          // Cierra el bloque o la llamada anterior.
        );

        // Crea el icono personalizado.
        const icono = crearIconoMarcador(estilo);

        // Crea el marcador.
        const marcador = new AdvancedMarkerElement({
          // Indica el mapa donde se colocará el marcador.
          map: mapa,

          // Define la posición geográfica del marcador.
          position: ubicacion,

          // Define el texto descriptivo del marcador.
          title: institucion.nombre || "Institución educativa",

          // Define el contenido visual del marcador.
          content: icono,
          // Cierra el bloque o la llamada anterior.
        });

        // Guarda el marcador para poder eliminarlo.
        marcadores.push(marcador);

        // Muestra información al hacer clic.
        marcador.addListener("click", () => {
          // Declara una variable para guardar el valor.
          const contenido =
            // Crea un nuevo elemento HTML.
            document.createElement("div");

          // Declara una variable para guardar el valor.
          const titulo =
            // Crea un nuevo elemento HTML.
            document.createElement("h3");

          // Asigna el texto visible en el elemento.
          titulo.textContent =
            // Continúa la instrucción anterior.
            institucion.nombre || "Sin nombre";

          // Declara una variable para guardar el valor.
          const nivel =
            // Crea un nuevo elemento HTML.
            document.createElement("p");

          // Asigna el texto visible en el elemento.
          nivel.textContent =
            // Continúa la instrucción anterior.
            "Nivel: " +
            // Completa la llamada a la función.
            (institucion.nivel || "No disponible");

          // Declara una variable para guardar el valor.
          const municipio =
            // Crea un nuevo elemento HTML.
            document.createElement("p");

          // Asigna el texto visible en el elemento.
          municipio.textContent =
            // Continúa la instrucción anterior.
            "Municipio: " +
            // Completa la llamada a la función.
            (institucion.municipio || "No disponible");

          // Declara una variable para guardar el valor.
          const direccion =
            // Crea un nuevo elemento HTML.
            document.createElement("p");

          // Asigna el texto visible en el elemento.
          direccion.textContent =
            // Continúa la instrucción anterior.
            "Dirección: " +
            // Completa la llamada a la función.
            (institucion.direccion || "No disponible");

          // Añade uno o más elementos al contenedor.
          contenido.append(
            // Continúa la expresión o colección anterior.
            titulo,
            // Continúa la expresión o colección anterior.
            nivel,
            // Continúa la expresión o colección anterior.
            municipio,
            // Continúa la instrucción anterior.
            direccion,
            // Cierra el bloque o la llamada anterior.
          );

          // Asigna el contenido que mostrará la ventana.
          ventanaInformacion.setContent(contenido);

          // Abre la ventana informativa sobre el mapa.
          ventanaInformacion.open({
            // Indica el mapa donde se colocará el marcador.
            map: mapa,

            // Continúa la instrucción anterior.
            anchor: marcador,
            // Cierra el bloque o la llamada anterior.
          });
          // Cierra el bloque o la llamada anterior.
        });
        // Cierra el bloque o la llamada anterior.
      });

      // Muestra información de seguimiento en la consola.
      console.log(
        // Continúa la expresión o colección anterior.
        "Marcadores mostrados en el mapa:",
        // Continúa la instrucción anterior.
        marcadores.length,
        // Cierra el bloque o la llamada anterior.
      );

      // Comprueba una condición antes de continuar.
      if (estadoMapa) {
        // Asigna el texto visible en el elemento.
        estadoMapa.textContent =
          // Continúa la instrucción anterior.
          "Mapa listo. " +
          // Continúa la instrucción anterior.
          marcadores.length +
          // Continúa la instrucción anterior.
          " marcadores visibles.";

        // Comprueba una condición antes de continuar.
        if (listaInstituciones.length > 300) {
          // Asigna el valor calculado a la variable.
          estadoMapa.textContent +=
            // Continúa la instrucción anterior.
            " Se muestran como máximo 300 marcadores.";
          // Cierra el bloque o la llamada anterior.
        }

        mostrarMapaAlternativo();
        // Cierra el bloque o la llamada anterior.
      }
      // Cierra el bloque o la llamada anterior.
    };

    // =================================================
    // 12. MOSTRAR TODAS LAS INSTITUCIONES AL INICIO
    // =================================================

    // Completa la llamada a la función.
    actualizarMarcadores(instituciones);

    // Muestra también los resultados iniciales.
    ejecutarBusqueda();

    // Muestra información de seguimiento en la consola.
    console.log(
      // Continúa la instrucción anterior.
      "Mapa e instituciones cargados correctamente.",
      // Cierra el bloque o la llamada anterior.
    );

    // Cierra el bloque o la llamada anterior.
  } catch (error) {
    // Muestra el error ocurrido en la consola.
    console.error(
      // Continúa la expresión o colección anterior.
      "Error al inicializar Google Maps:",
      // Continúa la instrucción anterior.
      error,
      // Cierra el bloque o la llamada anterior.
    );

    // Comprueba una condición antes de continuar.
    if (estadoMapa) {
      // Asigna el texto visible en el elemento.
      estadoMapa.textContent =
        // Continúa la instrucción anterior.
        "No fue posible inicializar el mapa.";
      // Cierra el bloque o la llamada anterior.
    }
    // Cierra el bloque o la llamada anterior.
  }
  // Cierra el bloque o la llamada anterior.
};

// Muestra el mapa alternativo si Google Maps genera un error externo.
window.addEventListener("error", (evento) => {
  const archivo = evento.filename || "";
  const mensaje = evento.message || "";

  if (
    !archivo.includes("maps.googleapis.com") &&
    !mensaje.includes("reading 'keys'")
  ) {
    return;
  }

  mostrarMapaAlternativo();
});

// =====================================================
// MOSTRAR UBICACIÓN Y ENCONTRAR ESCUELAS CERCANAS
// =====================================================

// Comprueba una condición antes de continuar.
if (botonMiUbicacion) {
  // Registra una acción para responder al evento.
  botonMiUbicacion.addEventListener("click", () => {
    // Comprueba una condición antes de continuar.
    if (!navigator.geolocation) {
      // Asigna el texto visible en el elemento.
      estadoUbicacion.textContent =
        // Continúa la instrucción anterior.
        "Tu navegador no admite la geolocalización.";

      // Devuelve el valor o resultado de la función.
      return;
      // Cierra el bloque o la llamada anterior.
    }

    // Comprueba una condición antes de continuar.
    if (!mapa || !AdvancedMarkerElementClass) {
      // Asigna el texto visible en el elemento.
      estadoUbicacion.textContent =
        // Continúa la instrucción anterior.
        "El mapa todavía se está preparando.";

      // Devuelve el valor o resultado de la función.
      return;
      // Cierra el bloque o la llamada anterior.
    }

    // Asigna el texto visible en el elemento.
    estadoUbicacion.textContent =
      // Continúa la instrucción anterior.
      "Solicitando permiso para acceder a tu ubicación...";

    // Solicita la ubicación actual al navegador.
    navigator.geolocation.getCurrentPosition(
      // Continúa la expresión anterior.
      (posicion) => {
        // Declara una variable para guardar el valor.
        const lat = posicion.coords.latitude;
        // Declara una variable para guardar el valor.
        const lng = posicion.coords.longitude;

        // Asigna al usuario las coordenadas actuales.
        ubicacionUsuario = { lat, lng };

        // Centrar el mapa en el usuario.
        mapa.setCenter(ubicacionUsuario);
        // Define el nivel de acercamiento del mapa.
        mapa.setZoom(14);

        // Crear el marcador del usuario.
        if (marcadorUsuario) {
          // Asigna el valor calculado a la variable.
          marcadorUsuario.map = null;
          // Cierra el bloque o la llamada anterior.
        }

        // Declara una variable para guardar el valor.
        const iconoUsuario =
          // Crea un nuevo elemento HTML.
          document.createElement("div");

        // Asigna el texto visible en el elemento.
        iconoUsuario.textContent = "Tú";

        // Aplica una propiedad visual al elemento.
        iconoUsuario.style.background = "#DC2626";
        // Aplica una propiedad visual al elemento.
        iconoUsuario.style.color = "white";
        // Aplica una propiedad visual al elemento.
        iconoUsuario.style.padding = "8px";
        // Aplica una propiedad visual al elemento.
        iconoUsuario.style.borderRadius = "50%";
        // Aplica una propiedad visual al elemento.
        iconoUsuario.style.fontWeight = "bold";
        // Aplica una propiedad visual al elemento.
        iconoUsuario.style.border = "2px solid white";

        // Asigna el valor calculado a la variable.
        marcadorUsuario =
          // Crea el marcador avanzado de Google Maps.
          new AdvancedMarkerElementClass({
            // Indica el mapa donde se colocará el marcador.
            map: mapa,

            // Define la posición geográfica del marcador.
            position: ubicacionUsuario,

            // Define el texto descriptivo del marcador.
            title: "Tu ubicación actual",

            // Define el contenido visual del marcador.
            content: iconoUsuario,
            // Cierra el bloque o la llamada anterior.
          });

        // Buscar instituciones en un radio de 10 km.
        const cercanas =
          // Busca instituciones que coincidan con la consulta.
          buscarInstitucionesCercanas(lat, lng);

        // Ordenar de la institución más cercana a la más lejana.
        cercanas.sort(
          (a, b) =>
            // Continúa la instrucción anterior.
            a.distanciaUsuario - b.distanciaUsuario,
          // Cierra el bloque o la llamada anterior.
        );

        // Actualizar los marcadores del mapa.
        actualizarMarcadores(cercanas);

        // Mostrar resultados.
        panelResultados.replaceChildren();

        // Crea un nuevo elemento HTML.
        const titulo = document.createElement("h3");

        // Asigna el texto visible en el elemento.
        titulo.textContent =
          // Continúa la instrucción anterior.
          "Instituciones educativas cercanas";

        // Añade el elemento creado dentro de su contenedor.
        panelResultados.appendChild(titulo);

        // Crea un nuevo elemento HTML.
        const resumen = document.createElement("p");

        // Asigna el texto visible en el elemento.
        resumen.textContent =
          // Continúa la instrucción anterior.
          "Se encontraron " +
          // Continúa la instrucción anterior.
          cercanas.length +
          // Continúa la instrucción anterior.
          " instituciones en un radio de 10 km.";

        // Añade el elemento creado dentro de su contenedor.
        panelResultados.appendChild(resumen);

        // Crear el contenedor del carrusel.
        const contenedorCarrusel = document.createElement("div");
        // Asigna la clase CSS del elemento.
        contenedorCarrusel.className = "contenedor-carrusel";

        // Crear la zona desplazable.
        const carrusel = document.createElement("div");
        // Asigna la clase CSS del elemento.
        carrusel.className = "carrusel-instituciones";

        // Crear las tarjetas.
        cercanas.slice(0, 50).forEach((institucion, indice) => {
          // Crea un nuevo elemento HTML.
          const elemento = document.createElement("div");
          // Asigna la clase CSS del elemento.
          elemento.className = "tarjeta-institucion";

          // Crea un nuevo elemento HTML.
          const nombre = document.createElement("h3");
          // Asigna el texto visible en el elemento.
          nombre.textContent =
            // Continúa la instrucción anterior.
            institucion.nombre || "Sin nombre";

          // Crea un nuevo elemento HTML.
          const numero = document.createElement("p");
          // Asigna el texto visible en el elemento.
          numero.textContent =
            // Continúa la instrucción anterior.
            "Institución " +
            (indice + 1) +
            " de " +
            // Selecciona el valor mínimo.
            Math.min(cercanas.length, 50);

          // Crea un nuevo elemento HTML.
          const municipio = document.createElement("p");
          // Asigna el texto visible en el elemento.
          municipio.textContent =
            // Continúa la instrucción anterior.
            "Municipio: " +
            // Completa la llamada a la función.
            (institucion.municipio || "No disponible");

          // Crea un nuevo elemento HTML.
          const distancia = document.createElement("p");

          // Crea un nuevo elemento HTML.
          const tituloTiempos = document.createElement("h4");

          // Crea un nuevo elemento HTML.
          const listaTiempos = document.createElement("div");

          // Obtiene distancia y tiempos de traslado.
          const tiempos = obtenerTiemposInstitucion(institucion);

          // Comprueba una condición antes de continuar.
          if (tiempos) {
            // Asigna el texto visible en el elemento.
            distancia.textContent =
              // Continúa la instrucción anterior.
              "Distancia aproximada en línea recta: " +
              // Continúa la instrucción anterior.
              tiempos.distancia +
              " km";

            // Asigna el texto visible en el elemento.
            tituloTiempos.textContent =
              // Continúa la instrucción anterior.
              "Tiempos estimados de traslado";

            // Crea un nuevo elemento HTML.
            const moto = document.createElement("p");
            // Asigna el texto visible en el elemento.
            moto.textContent = "🏍️ Moto: " + tiempos.moto + " min";

            // Crea un nuevo elemento HTML.
            const carro = document.createElement("p");
            // Asigna el texto visible en el elemento.
            carro.textContent = "🚗 Carro: " + tiempos.carro + " min";

            // Crea un nuevo elemento HTML.
            const camion = document.createElement("p");
            // Asigna el texto visible en el elemento.
            camion.textContent = "🚌 Camión: " + tiempos.camion + " min";

            // Crea un nuevo elemento HTML.
            const pie = document.createElement("p");
            // Asigna el texto visible en el elemento.
            pie.textContent = "🚶 A pie: " + tiempos.pie + " min";

            // Añade uno o más elementos al contenedor.
            listaTiempos.append(moto, carro, camion, pie);

            // Cierra el bloque o la llamada anterior.
          } else {
            // Asigna el texto visible en el elemento.
            distancia.textContent =
              // Continúa la instrucción anterior.
              "Distancia no disponible.";

            // Asigna el texto visible en el elemento.
            tituloTiempos.textContent =
              // Continúa la instrucción anterior.
              "Tiempos de traslado no disponibles.";
            // Cierra el bloque o la llamada anterior.
          }

          // Crear botón para abrir la ruta en Google Maps.
          const botonComoLlegar = document.createElement("button");

          // Asigna el texto visible en el elemento.
          botonComoLlegar.textContent = "📍 Cómo llegar";
          // Define el tipo del botón.
          botonComoLlegar.type = "button";

          // Registra una acción para responder al evento.
          botonComoLlegar.addEventListener("click", () => {
            // Comprueba una condición antes de continuar.
            if (!ubicacionUsuario) {
              // Muestra al usuario un aviso.
              alert("Primero debes permitir el acceso a tu ubicación.");
              // Devuelve el valor o resultado de la función.
              return;
              // Cierra el bloque o la llamada anterior.
            }

            // Comprueba una condición antes de continuar.
            if (!institucion.ubicacion) {
              // Muestra al usuario un aviso.
              alert("Esta institución no tiene coordenadas disponibles.");
              // Devuelve el valor o resultado de la función.
              return;
              // Cierra el bloque o la llamada anterior.
            }

            // Convierte el valor a número.
            const latitudDestino = Number(institucion.ubicacion.lat);
            // Convierte el valor a número.
            const longitudDestino = Number(institucion.ubicacion.lng);

            // Comprueba una condición antes de continuar.
            if (
              // Comprueba que el valor sea un número finito.
              !Number.isFinite(latitudDestino) ||
              // Comprueba que el valor sea un número finito.
              !Number.isFinite(longitudDestino)
              // Continúa la instrucción anterior.
            ) {
              // Muestra al usuario un aviso.
              alert("Las coordenadas de esta institución no son válidas.");
              // Devuelve el valor o resultado de la función.
              return;
              // Cierra el bloque o la llamada anterior.
            }

            // Declara una variable para guardar el valor.
            const origen =
              // Continúa la instrucción anterior.
              ubicacionUsuario.lat + "," + ubicacionUsuario.lng;

            // Declara una variable para guardar el valor.
            const destino =
              // Continúa la instrucción anterior.
              latitudDestino + "," + longitudDestino;

            // Declara una variable para guardar el valor.
            const urlGoogleMaps =
              // Asigna el valor calculado a la variable.
              "https://www.google.com/maps/dir/?api=1" +
              // Codifica el texto para usarlo en una URL.
              "&origin=" +
              encodeURIComponent(origen) +
              // Codifica el texto para usarlo en una URL.
              "&destination=" +
              encodeURIComponent(destino) +
              // Asigna el valor calculado a la variable.
              "&travelmode=driving";

            // Abre la dirección indicada en una nueva pestaña.
            window.open(urlGoogleMaps, "_blank", "noopener,noreferrer");

            // Cierra el bloque o la llamada anterior.
          });

          // Añade uno o más elementos al contenedor.
          elemento.append(
            // Continúa la expresión o colección anterior.
            numero,
            // Continúa la expresión o colección anterior.
            nombre,
            // Continúa la expresión o colección anterior.
            municipio,
            // Continúa la expresión o colección anterior.
            distancia,
            // Continúa la expresión o colección anterior.
            tituloTiempos,
            // Continúa la expresión o colección anterior.
            listaTiempos,
            // Continúa la instrucción anterior.
            botonComoLlegar,
            // Cierra el bloque o la llamada anterior.
          );

          // Añade el elemento creado dentro de su contenedor.
          carrusel.appendChild(elemento);
          // Cierra el bloque o la llamada anterior.
        });

        // Agregar carrusel.
        contenedorCarrusel.appendChild(carrusel);

        // Crear controles.
        const controles = document.createElement("div");
        // Asigna la clase CSS del elemento.
        controles.className = "controles-carrusel";

        // Crea un nuevo elemento HTML.
        const botonAnterior = document.createElement("button");
        // Asigna el texto visible en el elemento.
        botonAnterior.textContent = "❮ Anterior";
        // Define el tipo del botón.
        botonAnterior.type = "button";

        // Crea un nuevo elemento HTML.
        const botonSiguiente = document.createElement("button");
        // Asigna el texto visible en el elemento.
        botonSiguiente.textContent = "Siguiente ❯";
        // Define el tipo del botón.
        botonSiguiente.type = "button";

        // Añade uno o más elementos al contenedor.
        controles.append(botonAnterior, botonSiguiente);
        // Añade el elemento creado dentro de su contenedor.
        contenedorCarrusel.appendChild(controles);

        // Añade el elemento creado dentro de su contenedor.
        panelResultados.appendChild(contenedorCarrusel);

        // Desplazamiento entre tarjetas.
        function actualizarControles() {
          // Obtiene o compara la posición horizontal del carrusel.
          botonAnterior.disabled = carrusel.scrollLeft <= 0;

          // Activa o desactiva el botón según el estado.
          botonSiguiente.disabled =
            // Obtiene o compara la posición horizontal del carrusel.
            carrusel.scrollLeft + carrusel.clientWidth >=
            // Obtiene el ancho total desplazable del carrusel.
            carrusel.scrollWidth - 2;
          // Cierra el bloque o la llamada anterior.
        }

        // Registra una acción para responder al evento.
        botonAnterior.addEventListener("click", () => {
          // Desplaza el carrusel en la dirección indicada.
          carrusel.scrollBy({
            // Obtiene el ancho visible del carrusel.
            left: -carrusel.clientWidth,
            // Continúa la instrucción anterior.
            behavior: "smooth",
            // Cierra el bloque o la llamada anterior.
          });
          // Cierra el bloque o la llamada anterior.
        });

        // Registra una acción para responder al evento.
        botonSiguiente.addEventListener("click", () => {
          // Desplaza el carrusel en la dirección indicada.
          carrusel.scrollBy({
            // Obtiene el ancho visible del carrusel.
            left: carrusel.clientWidth,
            // Continúa la instrucción anterior.
            behavior: "smooth",
            // Cierra el bloque o la llamada anterior.
          });
          // Cierra el bloque o la llamada anterior.
        });

        // Registra una acción para responder al evento.
        carrusel.addEventListener("scroll", actualizarControles);

        // Actualiza el estado de los controles del carrusel.
        actualizarControles();

        // Asigna el texto visible en el elemento.
        estadoUbicacion.textContent =
          // Continúa la instrucción anterior.
          "Ubicación encontrada. Se muestran las instituciones cercanas.";

        // Comprueba una condición antes de continuar.
        if (cercanas.length === 0) {
          // Asigna el texto visible en el elemento.
          estadoUbicacion.textContent =
            // Continúa la instrucción anterior.
            "Tu ubicación fue encontrada, pero no hay instituciones registradas dentro de 10 km.";
          // Cierra el bloque o la llamada anterior.
        }

        // Cierra el bloque o la llamada anterior.
      },

      // Continúa la expresión anterior.
      (error) => {
        // Comprueba una condición antes de continuar.
        if (error.code === 1) {
          // Asigna el texto visible en el elemento.
          estadoUbicacion.textContent =
            // Continúa la instrucción anterior.
            "No se concedió permiso para acceder a la ubicación.";

          // Cierra el bloque o la llamada anterior.
        } else if (error.code === 2) {
          // Asigna el texto visible en el elemento.
          estadoUbicacion.textContent =
            // Continúa la instrucción anterior.
            "No fue posible determinar tu ubicación.";

          // Cierra el bloque o la llamada anterior.
        } else if (error.code === 3) {
          // Asigna el texto visible en el elemento.
          estadoUbicacion.textContent =
            // Continúa la instrucción anterior.
            "La solicitud de ubicación tardó demasiado.";

          // Cierra el bloque o la llamada anterior.
        } else {
          // Asigna el texto visible en el elemento.
          estadoUbicacion.textContent =
            // Continúa la instrucción anterior.
            "Ocurrió un error al obtener tu ubicación.";
          // Cierra el bloque o la llamada anterior.
        }

        // Muestra el error ocurrido en la consola.
        console.error(
          // Continúa la expresión o colección anterior.
          "Error de geolocalización:",
          // Continúa la instrucción anterior.
          error,
          // Cierra el bloque o la llamada anterior.
        );
        // Cierra el bloque o la llamada anterior.
      },

      // Inicia el bloque de instrucciones.
      {
        // Solicita la ubicación con mayor precisión.
        enableHighAccuracy: true,
        // Define el tiempo máximo de espera.
        timeout: 15000,
        // Indica si puede reutilizarse una ubicación anterior.
        maximumAge: 0,
        // Cierra el bloque o la llamada anterior.
      },
      // Cierra el bloque o la llamada anterior.
    );
    // Cierra el bloque o la llamada anterior.
  });
  // Cierra el bloque o la llamada anterior.
}

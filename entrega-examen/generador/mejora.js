// Informe 3: Plan de mejora. Las cifras "antes/después" se reciben en R (leídas de la evidencia real).
const L = require('./lib.js');
const { p, h2, h3, punto, leyenda, tabla } = L;

module.exports = function mejora(R) {
  const el = [];
  el.push(h2('2.4 Informe 3: Plan de mejora'));

  el.push(h3('2.4.1 Propuestas de mejora para las pruebas fallidas'));
  el.push(p('Las pruebas con resultado fallido en la ejecución inicial se agruparon por causa. Cada grupo originó una propuesta dirigida al equipo de desarrollo, priorizada según el impacto en datos, dinero o acceso, que es el contexto del problema en una cafetería: un inventario o una venta alterados afectan directamente la caja.'));
  el.push(tabla(['N.º', 'Propuesta de mejora', 'Pruebas fallidas que la originan', 'Severidad', 'Decisión'], [
    ['P1', 'Autenticar en el servidor con token firmado (JWT) y contraseña con hash BCrypt; el guard consulta al servidor y el cliente deja de contener credenciales.', 'CP-19.1, CP-19.3 y AUT-RS-02 (ejecución previa); CP-19.4 y CP-19.5 (nuevos)', 'Alta', 'Seleccionada (mejora 1)'],
    ['P2', 'Validar en el servicio de compra que la cantidad sea un entero mayor o igual a 1 y rechazar la venta completa si un ítem es inválido.', 'EX-10, EX-11, EX-12, EX-22', 'Alta', 'Seleccionada (mejora 2)'],
    ['P3', 'Validar en el servicio de productos nombre, precio, stock y duplicados, además del formulario.', 'EX-04, EX-05, EX-06, EX-07', 'Media', 'Seleccionada (mejora 3)'],
    ['P4', 'Eliminar los valores precargados del formulario de ingreso y la caja «Usuario demo».', 'PI-02.0 (código previo) y CP-19.5', 'Media', 'Seleccionada (mejora 4)'],
    ['P5', R.p5Texto, R.p5Pruebas, 'Media', R.p5Decision],
    ['P6', 'Mostrar un aviso cuando el almacenamiento local está dañado y se restauran los datos de ejemplo.', 'Hallazgo DIF-02 del Parcial 3 (sin prueba fallida en este plan)', 'Baja', 'Pendiente'],
    ['P7', 'Ampliar la compatibilidad a Firefox y realizar una prueba Beta con usuarios reales.', 'AUT-PN-05 condicionado', 'Baja', 'Pendiente (requiere recursos externos)']
  ], [5, 36, 27, 10, 22], { centrar: [0, 3] }));
  el.push(leyenda('Tabla 17. Propuestas de mejora. Fuente: elaboración propia.'));
  el.push(p('Se seleccionaron P1 a P4 porque cubren las fallas de mayor gravedad (acceso y manipulación de stock) y porque son las que se pueden verificar por completo con pruebas repetibles. P5 a P7 se mantienen como propuestas: P5 depende de dependencias externas del entorno de desarrollo y P6 y P7 requieren decisiones de diseño o recursos que exceden el plazo.'));

  el.push(h3('2.4.2 Correcciones realizadas'));
  el.push(p('**Mejora 1 – Autenticación verificable en el servidor (P1).** Se implementó el backend Spring Boot con tres piezas: un controlador de autenticación que recibe usuario y contraseña, compara con el hash BCrypt almacenado y emite un token JWT firmado (HMAC-SHA256, vigencia de 8 horas); un filtro que valida el token en cada petición; y un limitador de intentos que bloquea el usuario tras cinco fallas por un minuto. En el frontend se creó `AuthService`, el guard `authGuard` consulta `GET /api/auth/sesion` y deniega ante cualquier duda (token ausente, falso, vencido o servidor caído), y el token se guarda en `sessionStorage`. Con ello la bandera `coffeeflow_logged` y la comparación `usuario === \'admin\'` desaparecen del código publicado.'));
  el.push(p('**Mejora 2 – Validación de cantidades en la compra (P2).** `registrarVenta` rechaza antes de calcular cualquier valor las cantidades que no sean enteros mayores o iguales a 1. El mismo criterio se aplica en el backend (`VentaService`, máximo 1.000 por línea) y se agregó un chequeo de entero estricto en el controlador, porque la deserialización JSON truncaba 1,5 a 1 en silencio (defecto detectado por PI-C3 durante la construcción del backend).'));
  el.push(p('**Mejora 3 – Validación de datos del producto (P3).** `crearProducto` y `actualizarProducto` devuelven ahora un resultado con mensaje y no modifican el catálogo cuando el nombre está vacío, el precio no es entero mayor o igual a 1, el stock es negativo o decimal, o ya existe el mismo nombre en la categoría. El formulario muestra el mensaje junto al botón Guardar.'));
  el.push(p('**Mejora 4 – Formulario de ingreso sin credenciales visibles (P4).** Se eliminaron los valores `admin` y `1234` que el formulario traía precargados, la caja «Usuario demo» y su estilo. Esta mejora responde a la sugerencia de mitigación parcial de la retroalimentación del Parcial 3.'));
  el.push(p('Durante la integración del frontend con el backend la ejecución de aceptación reveló un defecto propio de la corrección: el mensaje de error del ingreso no se mostraba porque la aplicación no usa zone.js y el valor cambiaba después de una espera asíncrona. Se corrigió usando signals y se agregó la prueba PI-02.5, que verifica el render sin forzar la detección de cambios.'));

  el.push(h3('2.4.3 Reejecución de las pruebas fallidas'));
  el.push(p('Tras aplicar las mejoras se ejecutaron nuevamente todas las pruebas que habían fallado. La tabla 18 compara ambos resultados.'));
  el.push(tabla(['Prueba', 'Mejora', 'Resultado inicial', 'Resultado tras la corrección', 'Evidencia'], R.reejecucion, [10, 8, 18, 22, 42], { centrar: [1], estado: [2, 3] }));
  el.push(leyenda('Tabla 18. Resultados antes y después de las mejoras. Fuente: elaboración propia a partir de las ejecuciones registradas.'));
  el.push(p(R.reejecucionTexto));

  el.push(h3('2.4.4 Efecto de las mejoras en los atributos de calidad'));
  el.push(tabla(['Indicador', 'Antes', 'Después', 'Comentario'], R.comparativo, [24, 22, 22, 32], { estado: [] }));
  el.push(leyenda('Tabla 19. Comparación de indicadores. Fuente: elaboración propia.'));
  return el;
};

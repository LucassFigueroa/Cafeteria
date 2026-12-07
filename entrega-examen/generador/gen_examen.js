// Genera Informe_Examen_CoffeeFlow.docx (Calibri 11, 1,5 de interlineado, márgenes 3/3/4/2 cm, paginación inferior derecha).
const fs = require('fs');
const L = require('./lib.js');
const { p, h1, h2, h3, punto, leyenda, tabla, documento, Packer, Paragraph, TextRun, AlignmentType, TableOfContents, FONT, CM } = L;
const planF = require('./plan.js');
const resF = require('./resultados.js');
const mejF = require('./mejora.js');
const { CASOS } = require('./datos.js');

// ---------------------------------------------------------------- estados por caso (inicial / final)
const FALLAN_FRONT = ['EX-04', 'EX-05', 'EX-06', 'EX-07', 'EX-10', 'EX-11', 'EX-12', 'EX-22'];
const FALLAN_BACK = ['PI-C3', 'PI-C6'];
function estado(id, momento) {
  const fallaba = FALLAN_FRONT.includes(id) || FALLAN_BACK.includes(id);
  if (momento === 'antes') {
    if (fallaba) return 'Fallida';
    if (/^EX-/.test(id)) return 'Aprobada';
    if (/^PI-A9$|^PU-07$/.test(id)) return 'N/A (caso nuevo)';
    if (/^PI-C/.test(id)) return 'Aprobada';
    return 'Aprobada';
  }
  return fallaba ? 'Prueba válida' : 'Aprobada';
}

const R = { estado };

R.resumen = [
  ['Unitarias e integración del frontend (Vitest, 22 casos EX-01 a EX-22)', 'Vitest 4 + jsdom', '22', '14 aprobados, 8 fallidos', '22 aprobados'],
  ['Regresión completa del frontend', 'Vitest 4 + jsdom', '109', '91 aprobados, 8 fallidos (99 ejecutados)', '109 aprobados'],
  ['Unitarias e integración del backend', 'JUnit 5, Mockito, MockMvc, H2', '31', '28 aprobados, 2 fallidos (30 ejecutados)', '31 aprobados'],
  ['Interfaz (CP-01 a CP-21)', 'Eclipse/Maven, JUnit 5, Selenium 4', '43', '39 aprobados, 2 fallidos (41 ejecutados)', '43 aprobados'],
  ['Aceptación de punta a punta (AUT)', 'Selenium + Python', '21', '19 aceptados, 1 rechazado, 1 condicionado', '20 aceptados, 1 condicionado'],
  ['Manuales exploratorias (MAN)', 'Navegador, sin scripts', '4', 'N/A (casos nuevos)', '4 aprobados'],
  ['Análisis estático', 'SonarQube 26.9', '1', 'Quality Gate fallido', 'Quality Gate aprobado'],
  ['Seguridad', 'OWASP ZAP 2.17, npm audit', '2', '4 alertas ZAP; 32 vulnerabilidades', '3 alertas ZAP; 11 vulnerabilidades'],
  ['Rendimiento', 'Apache JMeter 5.6.3', '3', 'Sin API (línea base del sitio)', '0 % de errores en los 3 escenarios']
];
R.resumenTexto = 'La ejecución inicial del frontend, la suite Selenium y el ciclo de aceptación se hicieron sobre el código previo al examen (commit b5826b8) o sobre los resultados registrados en el respaldo del Parcial 3 (ciclo de aceptación del 26 de noviembre de 2026); la del backend corresponde a su primera ejecución durante la construcción. En la ejecución final todos los casos que habían fallado resultaron «Prueba válida», con una única excepción de alcance: el caso AUT-PN-05 permanece condicionado porque Firefox no está instalado en el equipo de pruebas y la compatibilidad con ese navegador no puede verificarse.';

R.interfaz = [
  ['Suite Selenium CP-01 a CP-21 (JUnit 5, Maven, Chrome)', '43', '39 aprobados; CP-19.1 y CP-19.3 fallidos', 'Aprobado (43 de 43)'],
  ['Aceptación AUT-RU (uso regular)', '5', 'Aceptado (5 de 5)', 'Aceptado (5 de 5)'],
  ['Aceptación AUT-RS (robustez y seguridad)', '6', 'AUT-RS-02 rechazado', 'Aceptado (6 de 6)'],
  ['Aceptación AUT-PN (procesos de negocio)', '5', 'AUT-PN-05 condicionado', 'Condicionado (Firefox ausente)'],
  ['Aceptación AUT-UX (usabilidad)', '5', 'Aceptado (5 de 5)', 'Aceptado (5 de 5)']
];
R.interfazTexto = 'Las pruebas de interfaz verifican de punta a punta el ingreso de productos y de compras y, desde esta versión, también la autenticación con servidor. CP-19.1 (sesión falsificada mediante la bandera `coffeeflow_logged`) y CP-19.3 (credenciales visibles en el JavaScript publicado) fallaban en la ejecución previa porque el sistema no tenía backend; con el token firmado ambas resultan válidas. Los tiempos de CP-21 con 200 productos y 500 ventas fueron: Dashboard 533 ms, Productos 103 ms, Nueva venta 756 ms, Reportes 121 ms y búsqueda 213 ms, todos bajo el umbral de 2 s.';

R.manuales = [
  ['MAN-01', 'En Productos, abrir «+ Nuevo producto» e intentar guardar «latte» (categoría Café, precio 2.800).', 'Rechazo con un mensaje claro; el catálogo no cambia.', 'Se mostró «Ya existe "latte" en la categoría Café.» junto al botón Guardar y el formulario siguió abierto.', 'Aprobada'],
  ['MAN-02', 'En Nueva venta, agregar cinco veces «Muffin de chocolate» (stock 4).', 'El carrito se detiene en 4 y se informa la falta de stock.', 'El carrito quedó en 4 unidades y apareció «No queda más stock de Muffin de chocolate.».', 'Aprobada'],
  ['MAN-03', 'Cerrar sesión y abrir directamente /dashboard; revisar el formulario de ingreso.', 'Redirección a /login, sin token y sin credenciales visibles.', 'Redirigió a /login; token nulo; campos vacíos, sin caja «Usuario demo» y sin el texto «1234» en pantalla.', 'Aprobada'],
  ['MAN-04', 'Detener el servidor de la API e intentar ingresar.', 'Un mensaje de falla de conexión distinto del de credenciales incorrectas.', 'Se mostró «No se pudo conectar con el servidor. Intenta nuevamente en unos minutos.»; al reiniciar el servidor el ingreso volvió a funcionar.', 'Aprobada']
];

R.sonarTexto = 'SonarQube 26.9 analizó 4.912 líneas de código del frontend (TypeScript, HTML, SCSS) y del backend (Java), además de las pruebas. La primera ejecución sobre el código del examen dejó el Quality Gate en estado fallido: había 7 incidencias nuevas y la cobertura del código nuevo era de 38,8 %, porque el backend todavía no informaba cobertura. Se corrigieron las incidencias, se incorporó JaCoCo a Maven para medir el backend y se repitió el análisis hasta obtener el estado aprobado.';
R.sonarTabla = [
  ['Quality Gate', 'Fallido (ERROR)', 'Aprobado (OK)', 'Aprobado'],
  ['Errores (bugs)', '3', '0', '0'],
  ['Code smells', '9', '0', '0'],
  ['Vulnerabilidades / Hotspots', '0 / 0', '0 / 0', '0 / 0'],
  ['Cobertura total', '66,9 %', '93,0 %', 'mayor o igual a 80 %'],
  ['Cobertura del código nuevo', '38,8 %', '91,8 %', 'mayor o igual a 80 %'],
  ['Duplicación', '0,0 %', '0,0 %', 'menor a 3 %'],
  ['Deuda técnica', '51 min', '0 min', 'sin deuda'],
  ['Clasificación (fiabilidad / seguridad / mantenibilidad)', 'E / A / A', 'A / A / A', 'A']
];
R.sonarTabla[8][1] = 'D / A / A';
R.sonarAnalisis = 'Las incidencias corregidas fueron: el uso repetido de una constante y de un generador aleatorio en el backend (S1192 y S2119), la hora sin zona horaria explícita (S8688), el acceso a hora con la API antigua (S2143, que se mantiene como excepción documentada porque la biblioteca de tokens exige java.util.Date), dos etiquetas accesibles que no coincidían con el texto visible (S7927), dos elementos con eventos de ratón sin equivalente de teclado, un contraste insuficiente en el menú lateral (S7924), un parámetro reasignado en el servicio de reportes (S7760) una aserción de prueba mal formulada (S5785) y una importación sin uso (S1128). Con ello la deuda técnica pasó de 51 minutos a cero.';

R.zapTexto = 'OWASP ZAP 2.17 se ejecutó con rastreo clásico, rastreo AJAX en Chrome, escaneo pasivo y escaneo activo sobre el sitio (puerto 8080) y sobre la API (puerto 8081, sin credenciales válidas). En la ejecución previa ZAP reportó una política CSP ausente, falta de protección contra clickjacking y ausencia del encabezado X-Content-Type-Options. Se agregó un archivo `serve.json` con los encabezados de seguridad, se retiró la inyección de estilos críticos mediante manejadores en línea del build de producción y se repitió el escaneo.';
R.zapTabla = [
  ['Content Security Policy (CSP) Header Not Set', 'Media', '5', '0', 'Corregida: se define una CSP restrictiva (solo origen propio y la API).'],
  ['Missing Anti-clickjacking Header', 'Media', '1', '0', 'Corregida: X-Frame-Options DENY y frame-ancestors none.'],
  ['X-Content-Type-Options Header Missing', 'Baja', '5', '0', 'Corregida: nosniff en todas las respuestas.'],
  ['CSP: style-src unsafe-inline', 'Media', '0', '5', 'Residual: Angular inserta estilos de componente en línea; requiere nonce generado por un servidor de aplicaciones. Riesgo aceptado para el piloto.'],
  ['Sub Resource Integrity Attribute Missing', 'Media', '0', '5', 'Residual: hojas de Google Fonts sin atributo integrity. Mejora propuesta: alojar las fuentes en el propio sitio.'],
  ['User Agent Fuzzer (API)', 'Informativa', '0', '3', 'Informativa: ZAP varió el agente de usuario y la API respondió igual; no requiere acción.'],
  ['Modern Web Application', 'Informativa', '5', '5', 'Informativa: indica una SPA; no requiere acción.']
];
R.npmTabla = [
  ['Críticas', '4', '0', '0'],
  ['Altas', '11', '1 (herramienta de desarrollo)', '1 antes; 0 después'],
  ['Moderadas', '17', '10', '0'],
  ['Total', '32', '11', '1 antes; 0 después']
];
R.npmTexto = 'Se actualizaron los paquetes de Angular a la versión 21.2.27 (21.2.32 para Angular Build y CLI) y se aplicaron las correcciones no disruptivas de npm. Las vulnerabilidades críticas pasaron de 4 a 0 y las dependencias que viajan en el sitio publicado quedaron sin vulnerabilidades conocidas. Las 11 restantes pertenecen a herramientas de desarrollo (empaquetado y pruebas) y su corrección exige un cambio de versión mayor, por lo que se dejan como propuesta P5 y no afectan el código publicado. Después de actualizar, las 109 pruebas del frontend y el build de producción continuaron funcionando.';

R.jmeterTexto = 'Se repitieron los escenarios de JMeter 5.6.3 sobre el sitio de producción (50 usuarios concurrentes durante dos minutos) y se agregaron dos escenarios nuevos sobre la API: carga de 50 usuarios y estrés de 200 usuarios durante un minuto, donde cada usuario inicia sesión, valida su sesión y consulta productos y ventas con su token. El criterio del plan es 0 % de errores y percentil 95 menor o igual a 2 s con la carga esperada.';
R.jmeterTabla = [
  ['Sitio: carga (6 vistas y recursos)', '50', '8.644', '0 (0,0 %)', '2,1', '5', '72,2 /s'],
  ['API: carga', '50', '1.330', '0 (0,0 %)', '17,1', '62', '23,1 /s'],
  ['API: estrés', '200', '5.332', '0 (0,0 %)', '16,9', '67', '90,5 /s']
];
R.jmeterAnalisis = 'Ningún escenario registró errores. En la API, el inicio de sesión es la operación más lenta (media de 60 ms y percentil 95 de 70 ms con 200 usuarios) porque la verificación BCrypt es deliberadamente costosa; las consultas autenticadas responden en 1 a 2 ms en promedio y con un percentil 95 de 4 ms o menos. El rendimiento de la API casi se cuadruplicó al pasar de 50 a 200 usuarios (de 23 a 90 solicitudes por segundo) sin degradar los tiempos, por lo que el sistema tiene margen respecto de la demanda esperada de una cafetería. Los escenarios de estrés extremo del sitio estático (hasta 1.000 usuarios) no se repitieron en esta versión: el frontend no cambió su estrategia de entrega, por lo que se conserva como referencia la ejecución del Parcial 3, indicada expresamente como línea base y no como medición actual.';

R.defectos = [
  ['DEF-05', 'La sesión era una bandera falsificable (`coffeeflow_logged`).', 'Alta', 'CP-19.1, AUT-RS-02', 'Cerrado (mejora 1)'],
  ['DEF-06', 'Credenciales admin/1234 dentro del JavaScript del cliente.', 'Alta', 'CP-19.3, AUT-RS-02', 'Cerrado (mejora 1)'],
  ['DEF-15', 'La compra aceptaba cantidades cero, negativas o decimales (una negativa aumentaba el stock).', 'Alta', 'EX-10, EX-11, EX-12, EX-22', 'Cerrado (mejora 2)'],
  ['DEF-16', 'El servicio de productos aceptaba precio o stock negativos, nombre vacío y duplicados.', 'Media', 'EX-04 a EX-07', 'Cerrado (mejora 3)'],
  ['DEF-17', 'Formulario de ingreso con usuario y clave precargados y caja «Usuario demo».', 'Media', 'PI-02.0, CP-19.5', 'Cerrado (mejora 4)'],
  ['DEF-18', 'API: una cantidad 1,5 se truncaba a 1 sin aviso.', 'Media', 'PI-C3 (primera ejecución)', 'Cerrado'],
  ['DEF-19', 'API: error de carga perezosa al listar ventas.', 'Media', 'PI-C6 (primera ejecución)', 'Cerrado'],
  ['DEF-20', 'El mensaje de error del ingreso no se mostraba tras la espera del servidor (aplicación sin zone.js).', 'Media', 'AUT-RU-01 (integración)', 'Cerrado'],
  ['DEF-21', 'La API no habilitaba CORS para el origen del frontend.', 'Media', 'AUT-RU-01 (integración); PI-A9', 'Cerrado'],
  ['DEF-22', 'Sitio sin CSP, sin protección contra clickjacking y sin nosniff.', 'Media', 'OWASP ZAP', 'Cerrado'],
  ['DEF-23', '12 incidencias de SonarQube y cobertura Java sin medir.', 'Media', 'SonarQube', 'Cerrado'],
  ['DEF-24', '32 vulnerabilidades de dependencias (4 críticas).', 'Media', 'npm audit', 'Parcial (11 de desarrollo)'],
  ['DEF-25', 'CSP con unsafe-inline y fuentes externas sin integridad.', 'Media', 'OWASP ZAP', 'Abierto (riesgo aceptado)']
];

R.p5Texto = 'Aplicar correcciones complementarias derivadas de las herramientas: encabezados de seguridad del sitio, incidencias de SonarQube y actualización de dependencias; y, como pendiente, alojar las fuentes en el sitio y actualizar las herramientas de desarrollo que requieren cambio de versión mayor.';
R.p5Pruebas = 'OWASP ZAP (CSP, clickjacking, nosniff), SonarQube (12 incidencias) y npm audit (32 vulnerabilidades)';
R.p5Decision = 'Aplicada como mejora complementaria (no es una de las cuatro); parcial en dependencias';

R.reejecucion = [
  ['CP-19.1', '1', 'Fallida (ejecución del Parcial 3)', 'Prueba válida (06-12-2026)', 'Surefire de Maven: TEST-CP19SeguridadSesionTest; captura CP-19_1_flag_manipulado'],
  ['CP-19.3', '1', 'Fallida (ejecución del Parcial 3)', 'Prueba válida (06-12-2026)', 'Surefire de Maven; captura CP-19_3_credenciales_cliente'],
  ['AUT-RS-02', '1', 'Rechazado (ciclo 4, 26-11-2026)', 'Prueba válida (ciclo 5, Aceptado)', 'resultados.json del ciclo 5 y captura AUT-RS-02_1_sesion_falsificada'],
  ['EX-10', '2', 'Fallida', 'Prueba válida', 'vitest_examen_ANTES.txt y vitest_examen_DESPUES.txt'],
  ['EX-11', '2', 'Fallida', 'Prueba válida', 'Ídem'],
  ['EX-12', '2', 'Fallida', 'Prueba válida', 'Ídem'],
  ['EX-22', '2', 'Fallida', 'Prueba válida', 'Ídem'],
  ['EX-04', '3', 'Fallida', 'Prueba válida', 'Ídem'],
  ['EX-05', '3', 'Fallida', 'Prueba válida', 'Ídem'],
  ['EX-06', '3', 'Fallida', 'Prueba válida', 'Ídem'],
  ['EX-07', '3', 'Fallida', 'Prueba válida', 'Ídem'],
  ['PI-02.0', '4', 'Fallida (código previo)', 'Prueba válida', 'vitest_M4_ANTES.txt (esperaba campos vacíos y recibió admin/1234) y vitest_completo_DESPUES.txt'],
  ['PI-C3', 'Compl.', 'Fallida (primera ejecución)', 'Prueba válida', 'maven_backend_test.txt (31 pruebas aprobadas)'],
  ['PI-C6', 'Compl.', 'Fallida (primera ejecución)', 'Prueba válida', 'Ídem']
];
R.reejecucionTexto = 'Los 14 casos que habían fallado resultan «Prueba válida». Además, los cinco casos nuevos CP-19.4, CP-19.5, PI-02.5, PI-A5 y PI-A9 protegen estas correcciones contra regresiones. La prueba PI-02.0 se ejecutó sobre una copia del código previo al examen para demostrar que realmente fallaba (recibía los valores `admin` y `1234` en lugar de campos vacíos).';
R.comparativo = [
  ['Casos fallidos', '14 (más 1 rechazado de aceptación)', '0', 'Todos los casos fallidos pasan a «Prueba válida».'],
  ['Quality Gate de SonarQube', 'Fallido', 'Aprobado', 'Cobertura de 66,9 % a 93,0 %; deuda de 51 min a 0 min.'],
  ['Alertas de ZAP de riesgo medio en el sitio', '2', '2', 'Cambian de naturaleza: las originales se corrigieron y la nueva CSP deja ver dos residuales.'],
  ['Vulnerabilidades npm (críticas / total)', '4 / 32', '0 / 11', 'En producción: de 1 a 0.'],
  ['Pruebas automatizadas', '99 en frontend; 41 en interfaz', '109 en frontend; 31 en backend; 43 en interfaz', 'El backend aporta 31 pruebas unitarias y de integración.'],
  ['Errores bajo carga', '0 % (sitio)', '0 % (sitio y API)', 'Sin degradación al agregar la API.']
];

// ---------------------------------------------------------------- portada, índice, intro
const centro = (t, o = {}) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { line: 360, after: o.after ?? 120, before: o.before ?? 0 }, children: [new TextRun({ text: t, font: FONT, size: o.size ?? 22, bold: o.bold })] });
const portada = [
  centro('DUOC UC', { bold: true, size: 28, before: 600 }),
  centro('', { after: 600 }),
  centro('Evaluación Final Transversal', { bold: true, size: 32, after: 120 }),
  centro('Plan de pruebas, resultados y plan de mejora del sistema CoffeeFlow', { bold: true, size: 26, after: 700 }),
  centro('Integrantes', { bold: true }),
  centro('Lucas Figueroa (Estudiante 1)'),
  centro('Santiago Serrano (Estudiante 2)', { after: 400 }),
  centro('Asignatura: TCY0101 Técnicas de Calidad de Software', { after: 60 }),
  centro('Sección: TÉCNICAS DE CALIDAD DE SOFTWARE_001D_OLS', { after: 60 }),
  centro('Profesora: Alicia Elena Ramos de Peraza', { after: 400 }),
  centro('6 de diciembre de 2026')
];

const indice = [
  new Paragraph({ pageBreakBefore: true, children: [new TextRun({ text: 'Índice', bold: true, font: FONT, size: 28 })], spacing: { line: 360, after: 160 } }),
  new TableOfContents('Índice', { hyperlink: true, headingStyleRange: '1-3' })
];

const intro = [
  h1('1. Introducción'),
  p('CoffeeFlow es una aplicación de gestión para cafeterías que permite ingresar productos, registrar compras o ventas con descuento automático de stock, consultar reportes y proteger el acceso mediante inicio de sesión. Durante el semestre el equipo diseñó un plan de pruebas (Parcial 1), automatizó y ejecutó pruebas con Selenium, SonarQube, OWASP ZAP y JMeter (Parcial 2) y certificó el producto mediante pruebas de aceptación (Parcial 3). Esta evaluación final reúne ese trabajo en tres informes: el plan de pruebas, los resultados de su ejecución y el plan de mejora, con foco en las pruebas unitarias y de integración entre el módulo de ingreso de productos y el módulo de ingreso de compra.'),
  p('El informe incorpora además las correcciones comprometidas tras la retroalimentación del Parcial 3. Las observaciones fueron la falta de usuarios reales y de validación en Firefox, la necesidad de repetir SonarQube, ZAP y npm audit sobre el código vigente, la conveniencia de mitigar parcialmente la exposición de credenciales en el cliente y la exigencia de un dictamen de certificación sin ambigüedad. Para resolver la principal debilidad pendiente, la autenticación vulnerable del cliente, se construyó un backend Spring Boot con contraseñas con hash y sesión con token firmado.'),
  p('El documento se organiza así. El capítulo 2 presenta el sistema, las correcciones de la retroalimentación y los tres informes exigidos. El capítulo 3 expone las conclusiones, incluido el dictamen del equipo, y el capítulo 4 lista la bibliografía. Las cifras provienen de ejecuciones realizadas el 6 de diciembre de 2026, salvo las líneas base que se indican de forma expresa; no se utilizan datos del Parcial 2 para evaluar la calidad actual.')
];

// ---------------------------------------------------------------- desarrollo 2.1
const contexto = [
  h1('2. Desarrollo'),
  h2('2.1 Sistema bajo prueba y correcciones del semestre'),
  h3('2.1.1 Arquitectura vigente'),
  p('El frontend es una aplicación de página única desarrollada con Angular 21 (componentes autónomos, signals y detección de cambios sin zone.js). Conserva el catálogo y las ventas en el almacenamiento local del navegador, como en las entregas anteriores. La novedad de esta versión es el backend `coffe`, desarrollado con Spring Boot 4.1.1 y Java 21, que ofrece una API REST con tres módulos: autenticación (usuarios con hash BCrypt, tokens JWT de ocho horas, bloqueo tras cinco intentos fallidos y CORS restringido), productos (alta, edición y baja con validación en el servidor) y compra (registro transaccional que valida cantidad, producto activo y stock, y descuenta el inventario). La persistencia usa JPA con H2 por defecto y MySQL mediante un perfil. El frontend usa hoy el backend para autenticar; la migración del catálogo y de las ventas a la API queda como evolución, y sus reglas ya cuentan con pruebas de integración.'),
  p('El modelo de pruebas sigue la pirámide habitual: muchas pruebas unitarias rápidas, pruebas de integración entre módulos y un conjunto menor de pruebas de interfaz de punta a punta. La figura de calidad se completa con análisis estático (SonarQube), seguridad (OWASP ZAP y npm audit) y rendimiento (JMeter).'),
  h3('2.1.2 Correcciones respecto de la retroalimentación del Parcial 3'),
  tabla(['Observación del Parcial 3', 'Acción en este informe', 'Estado'], [
    ['No se repitieron ZAP, SonarQube ni npm audit; no usar datos antiguos para evaluar la calidad actual.', 'Las tres herramientas y JMeter se ejecutaron sobre el código vigente el 6 de diciembre de 2026 (secciones 2.3.5 a 2.3.7). Las cifras antiguas aparecen solo como línea base rotulada.', 'Cumple'],
    ['Considerar mitigaciones parciales: quitar valores iniciales del formulario y la caja «Usuario demo».', 'Mejora 4 (sección 2.4.2) y prueba PI-02.0. Además se resolvió la causa de fondo con autenticación en servidor (mejora 1).', 'Cumple'],
    ['Aclarar si el dictamen es certificado o no y justificar la excepción del piloto respecto del plan.', 'El capítulo 3 emite un dictamen explícito y verifica uno por uno los criterios de aceptación del plan (tabla 2).', 'Cumple'],
    ['Cifras ambiguas en la cobertura de requisitos.', 'La cobertura se expresa ahora mediante la matriz de la tabla 6 y el registro de la tabla 9; no se usan etiquetas de proporción sin su base de cálculo.', 'Cumple'],
    ['No hubo validación en Firefox ni usuarios reales.', 'Firefox no está instalado en el equipo de pruebas y no se dispone de usuarios reales; ambos puntos quedan declarados como alcance excluido y pendiente (P7).', 'Pendiente'],
    ['Los cambios no estaban registrados en commits.', 'Los cambios del examen están preparados en el repositorio para registrarse en commits identificables por mejora.', 'Pendiente del equipo']
  ], [36, 52, 12], { estado: [2] }),
  leyenda('Tabla A. Atención de la retroalimentación del Parcial 3. Fuente: elaboración propia.')
];

// ---------------------------------------------------------------- conclusiones y bibliografía
const conclusiones = [
  h1('3. Conclusiones'),
  p('El plan de pruebas permitió verificar con evidencia repetible el comportamiento conjunto del ingreso de productos y del ingreso de compra. De los 55 casos diseñados para este plan, 10 fallaron en la ejecución inicial (8 en el frontend y 2 en el backend), y todos resultaron «Prueba válida» tras aplicar las correcciones. Las fallas más relevantes revelaban que las reglas de negocio vivían solo en los formularios: el servicio de compra aceptaba una cantidad negativa que aumentaba el stock y el servicio de productos aceptaba precios o stock negativos. Trasladar esas reglas a la capa de servicio, en el frontend y en el backend, es la mejora de mayor valor para la integridad del inventario y de la caja.'),
  p('La autenticación era la debilidad de seguridad abierta desde el Parcial 2. La construcción del backend con contraseñas con hash BCrypt y sesión con token firmado la cerró por completo: las pruebas CP-19.1, CP-19.3 y AUT-RS-02 pasaron de falladas a válidas y las credenciales dejaron de existir en el código publicado. La integración también demostró el valor de probar en capas, pues dos defectos propios de la corrección, el CORS faltante y el mensaje de error que no se mostraba sin zone.js, solo aparecieron al ejecutar el navegador real y no en las pruebas unitarias.'),
  p('Las herramientas confirmaron el resultado. SonarQube terminó con el Quality Gate aprobado, 0 errores, 0 code smells, 0 vulnerabilidades, deuda técnica nula y cobertura de 93,0 %. OWASP ZAP dejó de reportar las tres alertas originales del sitio, aunque su nueva política CSP evidenció dos debilidades residuales de riesgo medio. El análisis de dependencias bajó de 32 a 11 vulnerabilidades, ninguna crítica ni presente en el código publicado. JMeter no registró errores y mantuvo el percentil 95 en 5 ms para el sitio y en 70 ms para la API con 200 usuarios simultáneos.'),
  h2('3.1 Dictamen del equipo'),
  p('El equipo emite el siguiente dictamen: **el sistema CoffeeFlow se certifica con condiciones para un piloto supervisado y no se certifica para producción pública**. Los criterios de aceptación definidos en el plan (tabla 2) se cumplen: no hay casos críticos fallidos, no hay defectos de severidad alta abiertos, no hay credenciales en el cliente, la sesión se verifica en el servidor, ZAP no reporta alertas altas, no hay vulnerabilidades críticas aplicables, el rendimiento cumple el umbral y el Quality Gate está aprobado. La excepción que el Parcial 3 hizo respecto del plan ya no es necesaria para esos criterios; subsisten condiciones que impiden declarar el sistema listo para uso público.'),
  tabla(['Condición para salida pública', 'Motivo', 'Responsable'], [
    ['C1. Validar en Firefox y en un dispositivo móvil real.', 'No se pudo verificar RNF-03: Firefox no está instalado en el equipo de pruebas.', 'Equipo QA'],
    ['C2. Realizar una prueba Beta con usuarios reales de una cafetería.', 'Todas las pruebas las ejecutó el equipo; falta evidencia de uso por personas sin capacitación.', 'Equipo QA y cliente'],
    ['C3. Reemplazar la contraseña inicial y la clave de firma por secretos propios de cada entorno.', 'Ambos valores tienen un valor por defecto definido por el equipo para el piloto; deben sustituirse con COFFEEFLOW_ADMIN_PASSWORD y COFFEEFLOW_JWT_SECRET antes de la salida pública.', 'Desarrollo y operaciones'],
    ['C4. Migrar el catálogo y las ventas a la API y resolver las alertas residuales de ZAP.', 'Hoy el inventario vive en el navegador; la CSP exige style-src unsafe-inline y las fuentes externas carecen de integridad.', 'Desarrollo']
  ], [38, 44, 18]),
  leyenda('Tabla 20. Condiciones para la salida pública. Fuente: elaboración propia.'),
  p('Como aprendizaje, el equipo constata que automatizar pruebas no basta si no se prueban las reglas en cada capa donde pueden ser vulneradas, y que repetir las herramientas de análisis después de cada corrección es necesario, porque una mejora puede mostrar problemas que antes quedaban ocultos, como ocurrió con la política de seguridad de contenido.')
];

const biblio = [
  h1('4. Bibliografía'),
  ...[
    'Angular Team. (2026). __Angular documentation__. Google. https://angular.dev',
    'Apache Software Foundation. (2023). __Apache JMeter user manual__ (versión 5.6.3). https://jmeter.apache.org/usermanual/',
    'Jones, M., Bradley, J. y Sakimura, N. (2015). __JSON Web Token (JWT)__ (RFC 7519). Internet Engineering Task Force. https://www.rfc-editor.org/rfc/rfc7519',
    'OWASP Foundation. (2021). __OWASP Top 10:2021__. https://owasp.org/Top10/',
    'OWASP ZAP Project. (2026). __ZAP documentation__ (versión 2.17). https://www.zaproxy.org/docs/',
    'Pivotal Software. (2026). __Spring Boot reference documentation__ (versión 4.1). https://docs.spring.io/spring-boot/',
    'Pivotal Software. (2026). __Spring Security reference__. https://docs.spring.io/spring-security/reference/',
    'SonarSource. (2026). __SonarQube documentation__ (versión 26.9). https://docs.sonarsource.com/sonarqube/',
    'Selenium Project. (2026). __Selenium WebDriver documentation__. https://www.selenium.dev/documentation/',
    'The JUnit Team. (2026). __JUnit 5 user guide__. https://junit.org/junit5/docs/current/user-guide/',
    'Vitest Team. (2026). __Vitest guide__. https://vitest.dev/guide/'
  ].map(t => new Paragraph({ children: L.runs(t, { size: 22 }), spacing: { line: 360, after: 120 }, indent: { left: 567, hanging: 567 }, alignment: AlignmentType.LEFT }))
];

const hijos = [
  ...portada, ...indice, ...intro,
  ...contexto,
  ...planF(R),
  ...resF(R),
  ...mejF(R),
  ...conclusiones,
  ...biblio
];

const doc = documento(hijos, 'Evaluación Final Transversal - CoffeeFlow');
Packer.toBuffer(doc).then(b => {
  fs.mkdirSync('../informe', { recursive: true });
  fs.writeFileSync('../informe/Informe_Examen_CoffeeFlow.docx', b);
  console.log('docx generado', b.length);
});

// Informe final del examen siguiendo la "Plantilla Informe Final – Evaluación Final Transversal TCY0101".
// Formato: Calibri 11, interlineado 1,5, márgenes 3/3/4/2 cm, paginación inferior derecha (9 pt).
const fs = require('fs');
const path = require('path');
const L = require('./lib.js');
const { p, h1, h2, h3, punto, leyenda, tabla, figura, codigo, documento, Packer, Paragraph, TextRun, AlignmentType, TableOfContents, FONT } = L;
const { SEGMENTOS, CASOS } = require('./datos.js');
const CAP = path.resolve(__dirname, '../evidencias/capturas');
const cap = n => path.join(CAP, n);

// ============================================================ cifras reales (resumen de las ejecuciones)
const N = { vitest: 109, back: 35, sel: 43, aut: 21, man: 4, registro: CASOS.length };
const planificados = N.registro + N.sel + N.aut + N.man;           // 59 + 43 + 21 + 4 = 127
const nuevosInicial = 12;                                           // PI-A9, PU-07, PU-S1..S4, CP-19.4/19.5, MAN-01..04
const ejecInicial = planificados - nuevosInicial;                   // 115
const fallInicial = 13;                                             // EX x8, PI-C3, PI-C6, CP-19.1, CP-19.3, AUT-RS-02
const aprobInicial = ejecInicial - fallInicial;                     // 102
const pct = (a, b) => (100 * a / b).toFixed(1).replace('.', ',') + ' %';

const FALLAN = ['EX-04', 'EX-05', 'EX-06', 'EX-07', 'EX-10', 'EX-11', 'EX-12', 'EX-22', 'PI-C3', 'PI-C6'];
const NUEVOS = ['PI-A9', 'PU-07', 'PU-S1', 'PU-S2', 'PU-S3', 'PU-S4'];
const estado = (id, m) => m === 'antes' ? (FALLAN.includes(id) ? 'Fallida' : NUEVOS.includes(id) ? 'N/A (nuevo)' : 'Aprobada') : (FALLAN.includes(id) ? 'Prueba válida' : 'Aprobada');

const c = (t, o = {}) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { line: 360, after: o.after ?? 120, before: o.before ?? 0 }, children: [new TextRun({ text: t, font: FONT, size: o.size ?? 22, bold: o.bold })] });

// ============================================================ portada e índice
const portada = [
  c('DUOC UC', { bold: true, size: 28, before: 700 }),
  c('', { after: 500 }),
  c('CoffeeFlow – Sistema de gestión para cafetería', { bold: true, size: 32, after: 80 }),
  c('Informe Final · Evaluación Final Transversal', { bold: true, size: 26, after: 80 }),
  c('Plan de pruebas, resultados del plan de pruebas y plan de mejora', { size: 24, after: 600 }),
  c('Asignatura: Técnicas de Calidad del Software (TCY0101)', { after: 60 }),
  c('Integrantes: Lucas Figueroa y Santiago Serrano', { after: 60 }),
  c('Sección: TÉCNICAS DE CALIDAD DE SOFTWARE_001D_OLS', { after: 60 }),
  c('Docente: Alicia Elena Ramos de Peraza', { after: 60 }),
  c('Fecha de entrega: 06/12/2026')
];
const indice = [
  new Paragraph({ pageBreakBefore: true, children: [new TextRun({ text: 'Índice', bold: true, font: FONT, size: 28 })], spacing: { line: 360, after: 160 } }),
  new TableOfContents('Índice', { hyperlink: true, headingStyleRange: '1-3' })
];

// ============================================================ introducción
const intro = [
  h1('Introducción'),
  p('CoffeeFlow es un sistema de gestión para cafeterías que permite ingresar y mantener productos, registrar compras con descuento automático de inventario, consultar reportes y proteger el acceso mediante inicio de sesión. El caso entregado por la docente exige evaluar su calidad mediante pruebas unitarias y de integración entre el módulo de ingreso de productos y el módulo de ingreso de compra, decidir qué casos se automatizan y cuáles se ejecutan de forma manual, y proponer y aplicar un plan de mejora para los errores detectados.'),
  p('Para ello el equipo empleó Eclipse con Maven y JUnit 5 para la automatización (proyectos `coffe` y `pruebas-selenium`), Vitest para el frontend, Selenium WebDriver para la interfaz, SonarQube para el análisis estático, OWASP ZAP para el análisis dinámico de seguridad y Apache JMeter para el rendimiento. El documento se organiza en los tres informes solicitados: el Informe 1 presenta el plan de pruebas, el Informe 2 los resultados de su ejecución y el Informe 3 el plan de mejora, con cuatro correcciones y la reejecución de las pruebas que habían fallado. Luego se exponen las conclusiones, la bibliografía y los anexos.'),
  p('El trabajo no parte de cero: el proyecto se inició el 22 de agosto de 2026 y esta evaluación integra más de tres meses de trabajo. El plan de pruebas y los requisitos nacieron en el Parcial 1 (10 de septiembre); en el Parcial 2 (22 de octubre) se automatizaron las pruebas y se aplicaron SonarQube, OWASP ZAP y JMeter; en el Parcial 3 (26 de noviembre) se ejecutó la aceptación con usuarios simulados, se corrigieron los defectos y se certificó el sistema para un piloto. La sección «Antecedentes» resume esa trayectoria y el registro de defectos de este informe es acumulado.'),
  p('Las cifras corresponden a ejecuciones realizadas el 6 de diciembre de 2026. Cuando se usa una medición anterior como línea base, se rotula con su fecha y su origen. Con esto el informe también atiende la retroalimentación del Parcial 3, que pedía repetir SonarQube, OWASP ZAP y npm audit sobre el código vigente, mitigar la exposición de credenciales en el cliente y emitir un dictamen sin ambigüedad.')
];

// ============================================================ INFORME 1
const matrizGrupos = [
  ['E-01', 'Ingreso válido de producto', 'Unitaria', 'Automática', 'Repetible y determinista; protege el alta, la edición y la baja ante cambios (EX-01 a EX-03, PU-P1, PU-P6).'],
  ['E-02', 'Ingreso de producto con datos inválidos', 'Unitaria', 'Automática', 'Muchas combinaciones de entradas límite; automatizar evita omitir clases inválidas (EX-04 a EX-07, PU-P2 a PU-P5, PI-C7).'],
  ['E-03', 'Ingreso de compra válida y cálculo del total', 'Unitaria', 'Automática', 'El cálculo monetario debe verificarse en cada versión (EX-08, EX-09, PU-V1, PU-V2).'],
  ['E-04', 'Compra con cantidades inválidas (0, negativa, decimal)', 'Unitaria', 'Automática', 'Riesgo alto sobre inventario y caja; valores límite (EX-10 a EX-12, PU-V3, PI-C3).'],
  ['E-05', 'Compra de un producto recién ingresado', 'Integración', 'Automática', 'Valida el contrato entre ambos módulos (EX-13, PI-C1).'],
  ['E-06', 'Compra con stock insuficiente o líneas repetidas', 'Integración', 'Automática', 'Combinaciones numerosas de stock y cantidad (EX-14, EX-19, PU-V4, PU-V6, PI-C2).'],
  ['E-07', 'Producto desactivado, eliminado o inexistente', 'Integración', 'Automática', 'Estados del producto frente a la venta (EX-15, EX-16, PU-V5, PU-V7, PI-C4).'],
  ['E-08', 'Editar precio o stock frente a ventas e historial', 'Integración', 'Automática', 'Coherencia entre catálogo e historial (EX-17, EX-18, EX-20, EX-21, PI-C5, PI-C6).'],
  ['E-09', 'Compra atómica con un ítem inválido', 'Integración', 'Automática', 'Transacción: nada se descuenta si falla un ítem (EX-22, PI-C8).'],
  ['E-10', 'Autenticación, token y control de acceso', 'Integración / seguridad', 'Automática', 'Pruebas repetibles de sesión, token falsificado, vencido y fuerza bruta (PU-06, PU-07, PU-S1 a PU-S4, PI-02, PI-A1 a PI-A9, CP-19).'],
  ['E-11', 'Flujos de interfaz de punta a punta', 'Interfaz', 'Automática', 'Cubren el uso real en Chrome y Edge en cada versión (CP-01 a CP-21, AUT-RU, AUT-RS, AUT-PN, AUT-UX).'],
  ['E-12', 'Claridad de mensajes y ausencia de datos sensibles a la vista', 'Interfaz', 'Manual', 'Requiere juicio humano sobre legibilidad y recuperación (MAN-01 a MAN-03).'],
  ['E-13', 'Servidor detenido y recuperación', 'Sistema', 'Manual', 'Exige detener y reiniciar el servidor, operación de entorno (MAN-04).'],
  ['E-14', 'Seguridad, rendimiento y calidad estática', 'Sistema', 'Automática', 'Las herramientas generan métricas comparables (SonarQube, ZAP, npm audit, JMeter).']
];

const segs = [
  ['CafeteriaService.crearProducto() / actualizarProducto()', 'RF-09, RF-11, RF-15', [1, 2, 5, 8]],
  ['CafeteriaService.eliminarProducto()', 'RF-12', [1, 7, 8]],
  ['CafeteriaService.registrarVenta()', 'RF-18, RF-19, RF-20', [3, 4, 5, 6, 7, 8, 9]],
  ['Pantalla Productos (formulario)', 'RF-09 a RF-15', [2, 11, 12]],
  ['Pantalla Nueva venta (carrito)', 'RF-16 a RF-20', [6, 11, 12]],
  ['AuthService, authGuard y Login', 'RF-01, RF-02, RF-04', [10, 11, 12, 13]],
  ['ProductoService / ProductoController (API)', 'RF-09 a RF-15', [1, 2, 5, 7, 8]],
  ['VentaService / VentaController (API)', 'RF-18 a RF-20', [3, 4, 5, 6, 7, 8, 9]],
  ['AuthController, JwtFiltro, SeguridadConfig (API)', 'RF-01, RF-04, RNF-05', [10, 14]],
  ['Sitio publicado y API (RNF)', 'RNF-01 a RNF-14', [14]]
];


// ============================================================ ANTECEDENTES (trayectoria completa del semestre)
function antecedentes() {
  const el = [];
  el.push(h2('Antecedentes: del Parcial 1 al examen'));
  el.push(p('CoffeeFlow es el sistema de contexto de la asignatura desde el inicio del semestre. Cada evaluación parcial produjo artefactos que esta evaluación reutiliza: el listado de requisitos y los casos del Parcial 1 son la base del plan, la suite y las herramientas del Parcial 2 son las que se repiten, y los defectos y el dictamen del Parcial 3 definen qué debía corregirse.'));
  el.push(tabla(['Hito', 'Fechas', 'Trabajo realizado', 'Resultados'], [
    ['Inicio del caso', '22-08 a 10-09-2026', 'Repositorio y aplicación CoffeeFlow (Angular 21, datos en el navegador) con cinco módulos: autenticación, dashboard, productos, nueva venta y reportes.', 'Aplicación funcional que se tomó como sistema bajo prueba.'],
    ['Parcial 1: plan de pruebas', 'hasta el 10-09-2026', 'Listado de requisitos (24 funcionales y 14 no funcionales), contexto y funcionalidades, 20 casos de prueba, matriz de trazabilidad, plan de pruebas y cronograma (EDT y Gantt). Tres integrantes.', 'Plan de pruebas sin código ejecutable; base de la matriz y de los criterios de este informe.'],
    ['Parcial 2: automatización y herramientas', '01 a 22-10-2026', 'Suite Selenium con JUnit en Eclipse/Maven (CP-01 a CP-21, 41 ejecuciones), 63 pruebas de Vitest, SonarQube, OWASP ZAP (18-10) y JMeter hasta 1.000 usuarios. Dupla Lucas Figueroa y Santiago Serrano.', 'Cobertura de 96,2 %; SonarQube con 12 errores y 9 code smells; ZAP con 4 alertas; primeros defectos (DEF-01 a DEF-06).'],
    ['Parcial 3: aceptación y certificación', '18 a 26-11-2026', '21 casos de aceptación ejecutados en cuatro ciclos (ambientes Alfa y Beta, Chrome y Edge), cuestionario de usabilidad de 18 preguntas, medidas correctivas y cinco informes de resultados, ejecutivo y certificación.', '14 defectos (DEF-01 a DEF-14), 12 corregidos; Vitest en 77 pruebas; dictamen: sí a piloto supervisado, no a producción pública; DEF-05 y DEF-06 abiertos por requerir backend.'],
    ['Evaluación final', '06-12-2026', 'Backend Spring Boot con autenticación verificable, plan de pruebas de integración entre productos y compra, repetición de todas las herramientas, cuatro mejoras y reejecución.', '25 defectos acumulados, 23 corregidos; 208 pruebas automatizadas; Quality Gate aprobado.']
  ], [17, 14, 40, 29], { centrar: [1], size: 15 }));
  el.push(leyenda('Tabla A. Trayectoria del proyecto durante el semestre. Fuente: entregas parciales y repositorio del proyecto.'));
  el.push(p('La retroalimentación del Parcial 3 pidió repetir las herramientas de análisis, mitigar la exposición de credenciales, aclarar el dictamen y registrar los cambios en commits. La tabla B indica cómo se atendió cada observación.'));
  el.push(tabla(['Observación del Parcial 3', 'Acción en este informe', 'Estado'], [
    ['No se repitieron ZAP, SonarQube ni npm audit; no usar datos antiguos para evaluar la calidad actual.', 'Las tres herramientas y JMeter se ejecutaron el 06-12-2026 (secciones 2.4 a 2.6); las cifras antiguas aparecen solo como línea base rotulada.', 'Cumple'],
    ['Considerar mitigaciones parciales: quitar valores iniciales del formulario y la caja «Usuario demo».', 'Mejora 4 (sección 3.2); además la causa de fondo se resolvió con autenticación en servidor (mejora 1).', 'Cumple'],
    ['Aclarar si el dictamen es certificado o no y justificar la excepción del piloto.', 'El dictamen de las conclusiones verifica uno por uno los criterios de aceptación del plan (tabla 3).', 'Cumple'],
    ['Cifras ambiguas en la cobertura de requisitos.', 'La cobertura se expresa con la matriz de trazabilidad (tabla 7) y el registro de casos (Anexo B), con su base de cálculo.', 'Cumple'],
    ['Los cambios no estaban registrados en commits.', 'Todos los cambios de esta evaluación están registrados en commits identificables en la rama main del repositorio.', 'Cumple'],
    ['Hallazgos menores postergados (DIF-01 a DIF-04).', 'DIF-01 (nombres duplicados) y DIF-03 (contraste y teclado) se resolvieron con DEF-16 y DEF-23; DIF-02 y DIF-04 siguen pendientes.', 'Parcial'],
    ['No hubo validación en Firefox ni usuarios reales.', 'Firefox no está instalado en el equipo de pruebas y no se dispone de usuarios reales; quedan como condiciones C1 y C2.', 'Pendiente']
  ], [34, 54, 12], { estado: [2], size: 15 }));
  el.push(leyenda('Tabla B. Atención de la retroalimentación del Parcial 3. Fuente: elaboración propia.'));
  return el;
}

function informe1() {
  const el = [];
  el.push(h1('Desarrollo'));
  el.push(...antecedentes());
  el.push(h2('Informe 1. Plan de pruebas'));

  el.push(h3('1.1 Objetivo del plan de pruebas'));
  el.push(p('**Objetivo general.** Verificar, mediante pruebas unitarias y de integración entre el módulo de ingreso de productos y el módulo de ingreso de compra, que CoffeeFlow cumple sus requisitos funcionales y mantiene la integridad del inventario y de los montos, y que la autenticación protege ambos módulos, de modo de determinar el nivel de calidad del sistema y los defectos que deben corregirse antes de usarlo.'));
  el.push(p('**Objetivos específicos.**'));
  el.push(punto('Comprobar las reglas de negocio del ingreso de productos (nombre, categoría, precio, stock, estado) en la interfaz y en la capa de servicio.'));
  el.push(punto('Comprobar las reglas del ingreso de compra (cantidad, producto activo, stock disponible, total y persistencia) y su coherencia con el catálogo.'));
  el.push(punto('Verificar el efecto de editar, desactivar o eliminar un producto sobre las compras nuevas y sobre el historial.'));
  el.push(punto('Medir seguridad, rendimiento y calidad estática con herramientas de la industria, y corregir cuatro debilidades relevantes comprobando que las pruebas fallidas resulten «Prueba válida».'));

  el.push(h3('1.2 Alcance de las pruebas'));
  el.push(p('**Dentro del alcance:** el servicio y las pantallas de ingreso de productos y de ingreso de compra (frontend Angular), la API REST equivalente (backend Spring Boot), la autenticación y el control de acceso, y los atributos de seguridad, rendimiento y calidad estática. La tabla 1 lista los segmentos.'));
  el.push(tabla(['Id', 'Segmento a probar', 'Componentes'], SEGMENTOS.map(s => [s[0], s[1], s[2]]), [6, 34, 60]));
  el.push(leyenda('Tabla 1. Segmentos del sistema bajo prueba. Fuente: elaboración propia.'));
  el.push(p('**Fuera del alcance:** reportes y dashboard (solo regresión indirecta); accesibilidad con lectores de pantalla; compatibilidad con Firefox, porque no está instalado en el equipo de pruebas y solo se validó Chrome y Edge; y prueba Beta con usuarios reales, por falta de participantes. Ambas últimas se declaran como condiciones pendientes en las conclusiones.'));
  el.push(p('**Análisis del software y criterios de calidad.** El frontend está desarrollado con Angular 21 (componentes autónomos, signals y aplicación sin zone.js) y guarda catálogo y ventas en el almacenamiento local. El backend `coffe` usa Spring Boot 4.1.1, Java 21, JPA y H2, organizado en paquetes por módulo (`seguridad`, `productos`, `ventas`, `comun`). Se revisaron buenas prácticas de nomenclatura, modularidad, manejo de errores, validación en el servidor, duplicación y secretos fuera del código publicado.'));
  el.push(tabla(['Criterio de calidad', 'Buena práctica asociada', 'Cómo se mide', 'Herramienta'], [
    ['Mantenibilidad', 'Funciones cortas, sin duplicación ni código muerto', 'Code smells, deuda técnica, duplicación, complejidad', 'SonarQube'],
    ['Seguridad', 'Autenticación en servidor, validación de entradas, cabeceras seguras, dependencias al día', 'Vulnerabilidades, alertas de riesgo, vulnerabilidades de dependencias', 'OWASP ZAP, SonarQube, npm audit'],
    ['Funcionalidad', 'Reglas de negocio verificadas en cada capa', '% de casos aprobados', 'Vitest, JUnit 5, Selenium'],
    ['Rendimiento', 'Tiempos estables bajo carga', 'Tiempo medio, percentil 95, error, rendimiento', 'Apache JMeter'],
    ['Cobertura de pruebas', 'Probar las ramas relevantes', '% de líneas cubiertas', 'JaCoCo, Vitest, SonarQube']
  ], [20, 32, 28, 20]));
  el.push(leyenda('Tabla 2. Criterios de calidad y su medición. Fuente: elaboración propia.'));

  el.push(h3('1.3 Criterios de aceptación o rechazo'));
  el.push(tabla(['Criterio', 'Condición medible', 'Cómo se monitorea'], [
    ['Aceptación', '100 % de los casos críticos aprobados; 0 defectos de severidad alta abiertos; sin credenciales en el cliente; sesión verificada en el servidor; Quality Gate aprobado y cobertura mayor o igual a 80 %; 0 alertas altas de ZAP; sin vulnerabilidades críticas aplicables; con 50 usuarios, 0 % de errores y percentil 95 menor o igual a 2 s.', 'Registro de casos (Anexo B y tabla 9), informes de SonarQube, ZAP, npm audit y JMeter'],
    ['Rechazo', 'Un caso crítico fallido, un defecto de severidad alta abierto, acceso sin sesión válida, credenciales visibles, errores superiores a 1 % o percentil 95 mayor a 2 s con la carga esperada.', 'Registro de defectos (tabla 17) y mediciones de las herramientas'],
    ['Finalización', 'Todos los casos planificados ejecutados, los fallidos reejecutados tras su corrección y los resultados registrados con evidencia.', 'Indicador de avance de ejecución (tabla 18) y carpeta de evidencias']
  ], [14, 56, 30]));
  el.push(leyenda('Tabla 3. Criterios de aceptación, rechazo y finalización. Fuente: elaboración propia.'));
  el.push(p('La severidad se clasifica en **alta** (compromete acceso, credenciales, datos o dinero), **media** (comportamiento incorrecto con alternativa) y **baja** (estético o de formato).'));

  el.push(h3('1.4 Recursos para el desarrollo de las pruebas'));
  el.push(tabla(['Tipo', 'Recurso', 'Versión', 'Uso'], [
    ['Humano', 'Lucas Figueroa (Estudiante 1) y Santiago Serrano (Estudiante 2); Matías González participó en el Parcial 1', '—', 'Diseño, ejecución, análisis, corrección y presentación'],
    ['Software', 'Eclipse con Maven y JUnit 5', 'Maven 3.9.16 (wrapper), JUnit 5.10', 'Proyectos `coffe` y `pruebas-selenium`; ciclo `test`'],
    ['Software', 'Selenium WebDriver y Chrome / Edge', 'Selenium 4.48', 'Pruebas de interfaz con patrón Page Object'],
    ['Software', 'Vitest y jsdom', 'Vitest 4.1', 'Pruebas unitarias y de integración del frontend'],
    ['Software', 'Mockito, Spring Boot Test, MockMvc, JaCoCo', 'Spring Boot 4.1.1, JaCoCo 0.8.13', 'Aislamiento, integración con base H2 y cobertura'],
    ['Software', 'SonarQube Community Build', '26.9', 'Análisis estático, cobertura y deuda técnica'],
    ['Software', 'OWASP ZAP y npm audit', 'ZAP 2.17.0', 'Análisis dinámico de seguridad y de dependencias'],
    ['Software', 'Apache JMeter', '5.6.3', 'Pruebas de carga, estrés y volumen'],
    ['Hardware / entorno', 'Equipo con Windows 11, Node.js, Java 21; ambiente Alfa (4200), Beta (8080) y API (8081)', '—', 'Ejecución de todos los casos'],
    ['Datos de prueba', 'Ocho productos y tres ventas de ejemplo; 200 productos y 500 ventas para volumen', '—', 'Generados por el propio sistema y por los scripts de prueba']
  ], [16, 40, 20, 24]));
  el.push(leyenda('Tabla 4. Recursos del plan de pruebas. Fuente: elaboración propia.'));

  el.push(h3('1.5 Tipos de pruebas a realizar'));
  el.push(p('Se contemplan pruebas unitarias, de integración, de interfaz, de seguridad, de rendimiento y análisis estático. Para cada escenario se decide si se ejecuta de forma automatizada o manual y se justifica la decisión.'));
  el.push(tabla(['ID', 'Escenario', 'Nivel', 'Ejecución', 'Justificación (casos)'], matrizGrupos, [6, 24, 12, 11, 47], { centrar: [0, 3] }));
  el.push(leyenda('Tabla 5. Escenarios, nivel, método de ejecución y justificación. Fuente: elaboración propia.'));
  el.push(p('**Total:** 14 escenarios, 12 automatizados y 2 manuales. **Criterio usado para decidir:** se automatiza lo repetible, determinista y de alto riesgo, porque la automatización protege contra regresiones y permite medir cobertura; se ejecuta de forma manual lo que exige juicio humano (legibilidad de mensajes) o intervenir el entorno (detener el servidor). **Escenarios de seguridad considerados:** autenticación, token falsificado o vencido, fuerza bruta, validación de entradas (precio, cantidad, tipos), CORS, cabeceras HTTP, ataques del escaneo activo de ZAP y dependencias vulnerables.'));

  el.push(h3('1.6 Planificación y organización'));
  el.push(tabla(['Rol', 'Integrante', 'Responsabilidades'], [
    ['Diseño de casos y trazabilidad', 'Lucas Figueroa y Santiago Serrano', 'Inventario de escenarios, matriz de trazabilidad y criterios de aceptación'],
    ['Automatización', 'Santiago Serrano', 'Pruebas de Vitest, Selenium y ciclo de aceptación; ejecución y registro de resultados'],
    ['Backend y análisis estático / dinámico', 'Lucas Figueroa', 'API Spring Boot y sus pruebas JUnit; SonarQube, OWASP ZAP, npm audit y JMeter'],
    ['Corrección y reejecución', 'Lucas Figueroa y Santiago Serrano', 'Implementación de las cuatro mejoras y reejecución de las pruebas fallidas']
  ], [26, 24, 50]));
  el.push(leyenda('Tabla 6. Roles y responsabilidades. Fuente: elaboración propia.'));
  el.push(p('El avance se controla con el registro de casos (Anexo B), la ejecución completa de la suite tras cada cambio y los indicadores de la sección 2.8. Cada falla se registra con su evidencia antes de iniciar la corrección.'));

  el.push(h3('1.7 Matriz de trazabilidad entre las pruebas y los segmentos a probar'));
  el.push(p('La tabla 7 relaciona cada segmento (clase, método o pantalla) con sus requisitos y con los escenarios de la tabla 5 (E-01 a E-14) que lo verifican. Todos los segmentos tienen al menos un escenario.'));
  el.push(tabla(['Segmento (clase / método / pantalla)', 'Requisito', ...Array.from({ length: 14 }, (_, i) => String(i + 1))],
    segs.map(s => [s[0], s[1], ...Array.from({ length: 14 }, (_, i) => s[2].includes(i + 1) ? 'X' : '')]),
    [30, 12, ...Array(14).fill(4)], { centrar: Array.from({ length: 14 }, (_, i) => i + 2), size: 15 }));
  el.push(leyenda('Tabla 7. Matriz de trazabilidad segmentos ↔ escenarios (columnas 1 a 14 = E-01 a E-14). Fuente: elaboración propia.'));

  el.push(h3('1.8 Cronograma de actividades'));
  el.push(tabla(['Actividad', 'Responsable', 'Inicio', 'Fin', 'Estado'], [
    ['Parcial 1: requisitos, casos, matriz y plan de pruebas', 'Equipo', '22-08-2026', '10-09-2026', 'Completada'],
    ['Parcial 2: automatización, SonarQube, ZAP y JMeter', 'Equipo', '01-10-2026', '22-10-2026', 'Completada'],
    ['Parcial 3: aceptación, UAT y certificación', 'Ambos', '18-11-2026', '26-11-2026', 'Completada'],
    ['Diseño de casos de prueba y matriz', 'Ambos', '06-12-2026', '06-12-2026', 'Completada'],
    ['Ejecución de pruebas del frontend (Vitest)', 'Santiago Serrano', '06-12-2026', '06-12-2026', 'Completada'],
    ['Backend y pruebas JUnit', 'Lucas Figueroa', '06-12-2026', '06-12-2026', 'Completada'],
    ['Ejecución de Selenium (Eclipse/Maven) y ciclo de aceptación', 'Santiago Serrano', '06-12-2026', '06-12-2026', 'Completada'],
    ['Análisis estático, seguridad y rendimiento', 'Lucas Figueroa', '06-12-2026', '06-12-2026', 'Completada'],
    ['Pruebas manuales exploratorias', 'Ambos', '06-12-2026', '06-12-2026', 'Completada'],
    ['Corrección de defectos (cuatro mejoras)', 'Ambos', '06-12-2026', '06-12-2026', 'Completada'],
    ['Reejecución de pruebas fallidas', 'Santiago Serrano', '06-12-2026', '06-12-2026', 'Completada'],
    ['Informe final', 'Ambos', '06-12-2026', '06-12-2026', 'Completada'],
    ['Presentación individual', 'Ambos', '07-12-2026', '07-12-2026', 'Pendiente']
  ], [42, 20, 13, 13, 12], { centrar: [2, 3, 4], estado: [4] }));
  el.push(leyenda('Tabla 8. Cronograma de actividades. Fuente: elaboración propia.'));
  el.push(p('La planilla consolidada del plan de pruebas se adjunta en el Anexo A.'));
  return el;
}

// ============================================================ INFORME 2
function informe2() {
  const el = [];
  el.push(h2('Informe 2. Resultados del plan de pruebas'));

  el.push(h3('2.1 Ejecución según el cronograma'));
  el.push(p('Todas las actividades se ejecutaron en la fecha planificada (06-12-2026), sin desviaciones. Las ejecuciones iniciales corresponden al código previo al examen (frontend, interfaz y aceptación) o a la primera ejecución del backend; las finales, a las pruebas realizadas después de aplicar las cuatro mejoras. Cada caso se registra en la planilla del Anexo B.'));
  el.push(tabla(['ID (grupo)', 'Fecha', 'Ejecutor', 'Resultado obtenido (inicial → final)', 'Estado', 'Evidencia'], [
    ['EX-01 a EX-22 (Vitest)', '06-12-2026', 'S. Serrano', '14 de 22 aprobados → 22 de 22', 'Prueba válida', 'vitest_examen_ANTES / DESPUES.txt'],
    ['Regresión del frontend (109 casos)', '06-12-2026', 'S. Serrano', '91 de 99 → 109 de 109 aprobados', 'Aprobado', 'vitest_completo_DESPUES.txt'],
    ['PU-P, PU-V, PI-C, PI-A, PU-S (JUnit)', '06-12-2026', 'L. Figueroa', '28 de 30 → 35 de 35 aprobados', 'Prueba válida', 'maven_backend_test.txt'],
    ['CP-01 a CP-21 (Selenium, Maven)', '06-12-2026', 'S. Serrano', '39 de 41 → 43 de 43 aprobados', 'Prueba válida', 'surefire/*.txt'],
    ['AUT-RU / RS / PN / UX (21)', '06-12-2026', 'S. Serrano', '19 aceptados, 1 rechazado, 1 condicionado → 20 aceptados, 1 condicionado', 'Condicionado', 'aut_ciclo5/resultados.json'],
    ['MAN-01 a MAN-04', '06-12-2026', 'Ambos', '4 de 4 aprobados', 'Aprobado', 'Tabla 12'],
    ['SonarQube', '06-12-2026', 'L. Figueroa', 'Quality Gate fallido → aprobado', 'Prueba válida', 'sonar_1ra_ejecucion / sonar_DESPUES'],
    ['ZAP, npm audit, JMeter', '06-12-2026', 'L. Figueroa', 'Ver secciones 2.5 y 2.6', 'Aprobado', 'ZAP_*.json, npm_audit_*.json, jmeter/']
  ], [24, 11, 11, 28, 12, 14], { centrar: [1, 4], estado: [4], size: 15 }));
  el.push(leyenda('Tabla 9. Ejecución de las pruebas según el cronograma. Fuente: elaboración propia.'));
  el.push(p('El caso AUT-PN-05 quedó condicionado únicamente porque la compatibilidad con Firefox (RNF-03) no pudo verificarse: Firefox no está instalado en el equipo de pruebas.'));

  el.push(h3('2.2 Pruebas funcionales automatizadas'));
  el.push(p('**Estructura del proyecto.** El proyecto Maven `coffe` (abierto en Eclipse) separa `src/main/java` (paquetes `seguridad`, `productos`, `ventas` y `comun`) de `src/test/java` (pruebas unitarias con Mockito e integración con MockMvc y H2). El `pom.xml` declara los starters de Spring Boot (webmvc, data-jpa, security, validation), `jjwt`, H2, los starters de prueba y el plugin JaCoCo. El ciclo de Maven utilizado es `mvnw test`, que compila, ejecuta las pruebas y genera el informe de cobertura. El proyecto `pruebas-selenium` sigue la misma estructura con `base`, `pages` (Page Object) y `tests`.'));
  el.push(tabla(['ID', 'Funcionalidad', 'Técnica de diseño', 'Datos de entrada', 'Esperado', 'Obtenido (inicial → final)', 'Estado'], [
    ['EX-04', 'Ingreso de producto: precio', 'Partición de equivalencia', 'precio = −500', 'Rechazo; catálogo sin cambios', 'Se guardaba → rechazo', 'Falla → Pasa'],
    ['EX-05', 'Ingreso de producto: stock', 'Valores límite', 'stock = −3 (límite 0)', 'Rechazo', 'Se guardaba → rechazo', 'Falla → Pasa'],
    ['EX-07', 'Ingreso de producto: duplicado', 'Tabla de decisión (mismo nombre y categoría)', '«Latte», categoría Café', 'Rechazo por duplicado', 'Se guardaba → rechazo', 'Falla → Pasa'],
    ['EX-10', 'Compra: cantidad', 'Valores límite', 'cantidad = 0 (mínimo 1)', 'Rechazo', 'Aceptaba → rechazo', 'Falla → Pasa'],
    ['EX-11', 'Compra: cantidad negativa', 'Partición de equivalencia', 'cantidad = −5', 'Rechazo; stock intacto', 'Aumentaba el stock → rechazo', 'Falla → Pasa'],
    ['EX-12', 'Compra: cantidad decimal', 'Partición de equivalencia', 'cantidad = 1,5', 'Rechazo', 'Aceptaba → rechazo', 'Falla → Pasa'],
    ['EX-14', 'Compra: stock insuficiente', 'Valores límite', 'stock 3, pedido 4', 'Rechazo; stock = 3', 'Rechazo', 'Pasa'],
    ['EX-15', 'Compra de producto desactivado', 'Tabla de decisión (activo, existe, stock)', 'Espresso desactivado', 'Rechazo', 'Rechazo', 'Pasa'],
    ['EX-22', 'Compra atómica con un ítem inválido', 'Tabla de decisión', 'Cappuccino ×2 + Latte ×(−1)', 'Rechazo total; stock intacto', 'Aceptaba la venta con una línea negativa → rechazo total', 'Falla → Pasa'],
    ['PI-C3', 'API compra: cantidad 0, −5 y 1,5', 'Partición de equivalencia', 'JSON con 0, −5 y 1,5', 'HTTP 400; stock intacto', '1,5 se truncaba a 1 → HTTP 400', 'Falla → Pasa']
  ], [7, 17, 17, 15, 14, 18, 12], { centrar: [0, 6], estado: [6], size: 14 }));
  el.push(leyenda('Tabla 10. Pruebas funcionales automatizadas representativas. Fuente: elaboración propia.'));
  el.push(p('El siguiente código muestra una prueba JUnit representativa (preparación, ejecución y aserción) del módulo de compra, con el repositorio simulado mediante Mockito:'));
  el.push(...codigo([
    '@Test',
    '@DisplayName("PU-V4 stock insuficiente rechaza la venta y no descuenta")',
    'void stockInsuficiente() {',
    '    Producto p = producto("Brownie", 2100, 3, true);              // preparación',
    '    when(productos.findById(1L)).thenReturn(Optional.of(p));',
    '',
    '    assertThatThrownBy(() -> servicio.registrar(            // ejecución',
    '            List.of(new ItemSolicitud(1L, 4))))',
    '        .isInstanceOf(NegocioException.class)               // aserciones',
    '        .hasMessageContaining("Stock insuficiente");',
    '    assertThat(p.getStock()).isEqualTo(3);',
    '    verify(ventas, never()).save(any());',
    '}'
  ]));
  el.push(leyenda('Código 1. Prueba unitaria PU-V4 (VentaServiceTest). Fuente: proyecto `coffe`.'));
  el.push(p('El reporte de Maven registró 35 pruebas del backend aprobadas (0 fallas, 0 errores). JaCoCo midió una cobertura de **93,8 % de las líneas**, 78,7 % de las ramas y 93,7 % de las instrucciones del backend; el frontend alcanzó 95,96 % de líneas con Vitest. La calidad del código de prueba se resguarda con nombres descriptivos que incluyen el identificador del caso, un solo comportamiento por prueba, aserciones sobre el estado final (no solo sobre la ausencia de errores) y repositorios simulados que aíslan cada capa.'));

  el.push(h3('2.3 Pruebas de interfaz de usuario'));
  el.push(tabla(['Pantalla o flujo', 'Qué se validó', 'Casos', 'Aprobados', 'Fallidos (inicial → final)'], [
    ['Ingreso de productos (CP-07 a CP-11)', 'Alta, validación de campos, edición, eliminación con confirmación, búsqueda y filtro', '10', '10', '0 → 0'],
    ['Ingreso de compra (CP-12 a CP-15)', 'Carrito, totales, confirmación, límites de stock, productos inactivos', '7', '7', '0 → 0'],
    ['Consultas, dashboard y reportes (CP-05, CP-06, CP-16)', 'Indicadores, alertas de stock, reporte por fechas', '7', '7', '0 → 0'],
    ['Autenticación y acceso (CP-01 a CP-04, CP-19)', 'Ingreso, errores, cierre de sesión, rutas protegidas, sesión falsificada, credenciales en el cliente', '13', '13', '2 → 0'],
    ['Robustez y portabilidad (CP-17, CP-18, CP-20, CP-21)', 'Datos dañados, localización, sin conexión, 200 productos y 500 ventas', '6', '6', '0 → 0'],
    ['Total', 'Suite Selenium con JUnit 5 en Maven', '43', '43', '2 → 0']
  ], [28, 38, 8, 12, 14], { centrar: [2, 3, 4] }));
  el.push(leyenda('Tabla 11. Resultados de las pruebas de interfaz (Selenium). Fuente: informes Surefire de Maven.'));
  el.push(p('Además se ejecutaron 21 casos de aceptación (AUT) en los ambientes Alfa y Beta con Chrome y Edge: 20 aceptados y 1 condicionado por Firefox. La figura 1 muestra una prueba fallida (código previo: con un token falso y la bandera antigua, el sistema permitía ver el Dashboard) y la figura 2 la misma prueba aprobada tras la corrección.'));
  el.push(figura(cap('ANTES_AUT-RS-02_sesion_falsificada.png'), 330));
  el.push(leyenda('Figura 1. AUT-RS-02 fallida (ejecución del 26-11-2026 sobre el código previo): se mostraba el Dashboard sin sesión válida. Fuente: ciclo de aceptación 4.'));
  el.push(figura(cap('DESPUES_AUT-RS-02_sesion_falsificada.png'), 330));
  el.push(leyenda('Figura 2. AUT-RS-02 aprobada (06-12-2026): el acceso se deniega y se vuelve a /login. Fuente: ciclo de aceptación 5.'));

  el.push(h3('2.3.1 Pruebas manuales exploratorias'));
  el.push(tabla(['Id', 'Procedimiento', 'Resultado esperado', 'Resultado obtenido', 'Estado'], [
    ['MAN-01', 'En Productos, intentar guardar «latte» (categoría Café, precio 2.800).', 'Rechazo con mensaje claro; el catálogo no cambia.', 'Mensaje «Ya existe "latte" en la categoría Café.»; el formulario siguió abierto.', 'Aprobada'],
    ['MAN-02', 'En Nueva venta, agregar cinco veces «Muffin de chocolate» (stock 4).', 'El carrito se detiene en 4 y se avisa la falta de stock.', 'Carrito en 4 unidades y mensaje «No queda más stock de Muffin de chocolate.».', 'Aprobada'],
    ['MAN-03', 'Cerrar sesión y abrir /dashboard; revisar el formulario de ingreso.', 'Redirección a /login, sin token y sin credenciales visibles.', 'Redirigió a /login; token nulo; campos vacíos y sin caja «Usuario demo».', 'Aprobada'],
    ['MAN-04', 'Detener la API e intentar ingresar.', 'Mensaje de falla de conexión distinto del de credenciales.', 'Mensaje «No se pudo conectar con el servidor…»; al reiniciar, el ingreso volvió a funcionar.', 'Aprobada']
  ], [8, 30, 22, 30, 10], { centrar: [0, 4], estado: [4], size: 15 }));
  el.push(leyenda('Tabla 12. Registro de pruebas manuales. Fuente: elaboración propia.'));

  el.push(h3('2.4 Análisis estático con SonarQube'));
  el.push(p('Como línea base, el análisis del Parcial 2 (22 de octubre de 2026) midió 12 errores, 9 code smells, 45 minutos de deuda técnica y 96,2 % de cobertura sobre 3.844 líneas del frontend. SonarQube 26.9 analizó ahora el proyecto `coffeeflow` (frontend y backend) el 6 de diciembre de 2026. La primera ejecución sobre el código del examen dejó el Quality Gate fallido: 3 errores, 9 code smells, 7 incidencias nuevas y cobertura de código nuevo de 38,8 % (el backend aún no informaba cobertura). Se corrigieron las incidencias, se incorporó JaCoCo y se repitió el análisis hasta aprobarlo. La figura 3 resume las métricas finales.'));
  el.push(figura(cap('Sonar_resumen_metricas.png'), 470));
  el.push(leyenda('Figura 3. Métricas finales de SonarQube. Fuente: API de SonarQube, proyecto coffeeflow, 06-12-2026.'));
  el.push(tabla(['Variable', 'Métrica SonarQube', 'Valor (1.ª → final)', 'Interpretación'], [
    ['Calidad general', 'Quality Gate', 'Fallido → Aprobado', 'Se cumplen las condiciones sobre código nuevo; el equipo decidió no cerrar hasta aprobarlo.'],
    ['Seguridad', 'Vulnerabilidades / Security Hotspots', '0 / 0 → 0 / 0', 'Sin vulnerabilidades ni puntos críticos de seguridad en el código analizado.'],
    ['Fiabilidad', 'Bugs', '3 → 0', 'Se eliminaron un generador aleatorio recreado y dos defectos de accesibilidad.'],
    ['Mantenibilidad', 'Code Smells', '9 → 0', 'Constantes duplicadas, API de fecha sin zona horaria y etiquetas inconsistentes corregidas.'],
    ['Deuda técnica', 'Esfuerzo de remediación', '51 min → 0 h', 'No queda trabajo pendiente de calidad interna.'],
    ['Complejidad', 'Ciclomática / cognitiva', '320 / 106', 'Promedio de 1,6 por función (196 funciones): código simple de mantener y probar.'],
    ['Pruebas', 'Cobertura', '66,9 % → 93,0 %', 'Con JaCoCo se midió el backend; 40 de 671 líneas sin cubrir.'],
    ['Duplicación', 'Líneas duplicadas', '0,0 %', 'Sin duplicación.']
  ], [16, 24, 18, 42], { size: 15 }));
  el.push(leyenda('Tabla 13. Variables y métricas de SonarQube. Fuente: SonarQube 26.9.'));
  el.push(p('**Deuda técnica y rendimiento.** Las 12 incidencias iniciales sumaban 51 minutos de deuda y se resolvieron en su totalidad. La única regla que se mantiene como excepción documentada es S2143 sobre `java.util.Date`, que la biblioteca de tokens exige para las fechas de emisión y expiración. En cuanto al rendimiento, Sonar señaló la recreación de un generador aleatorio (S2119) en el servicio de tokens, que se resolvió con una instancia única.'));

  el.push(h3('2.5 Análisis dinámico de seguridad con OWASP ZAP'));
  el.push(p('**Configuración.** Se ejecutó ZAP 2.17.0 en modo de automatización con dos contextos: el sitio (`http://localhost:8080`) y la API (`http://localhost:8081`), con el proxy en el puerto 8090 para no chocar con el sitio. El flujo entre componentes fue: el plan definió los contextos y las URL en el alcance; el __requestor__ visitó las rutas de la aplicación y de la API; el __spider__ clásico y el __spider__ AJAX (Chrome sin ventana) descubrieron las rutas de la aplicación de página única; el escaneo pasivo revisó cabeceras y contenido sin atacar; el escaneo activo simuló ataques en el entorno de pruebas; y finalmente se generó el informe con los niveles de riesgo y confianza. La API se escaneó sin credenciales válidas; sus endpoints autenticados se verifican con las pruebas PI-A1 a PI-A9.'));
  el.push(figura(cap('ZAP_resumen_alertas.png'), 470));
  el.push(leyenda('Figura 4. Resumen del informe de ZAP: 0 alertas altas, 2 medias, 0 bajas y 2 informativas. Fuente: ZAP 2.17.0, 06-12-2026.'));
  el.push(tabla(['ID', 'Alerta', 'URL / parámetro', 'Riesgo', 'Confianza', 'Evidencia'], [
    ['Z-01', 'CSP: style-src unsafe-inline', 'http://localhost:8080 / Content-Security-Policy', 'Medio', 'Alta', 'Figura 4'],
    ['Z-02', 'Sub Resource Integrity Attribute Missing', 'http://localhost:8080 (hojas de Google Fonts)', 'Medio', 'Alta', 'Figura 4'],
    ['Z-03', 'User Agent Fuzzer', 'http://localhost:8081/api/auth/login / User-Agent', 'Informativo', 'Media', 'ZAP_DESPUES.html'],
    ['Z-04', 'Modern Web Application', 'http://localhost:8080', 'Informativo', 'Media', 'ZAP_DESPUES.html']
  ], [7, 30, 32, 10, 10, 11], { centrar: [0, 3, 4, 5], size: 15 }));
  el.push(leyenda('Tabla 14. Alertas de OWASP ZAP de la ejecución final. Fuente: ZAP 2.17.0.'));
  el.push(p('**Comparación con la ejecución previa.** La última ejecución disponible era del 18 de octubre de 2026 (Parcial 2; el Parcial 3 no la repitió) y reportaba una política CSP ausente (5 instancias), falta de protección contra clickjacking (1) y falta del encabezado X-Content-Type-Options (5). Las tres se corrigieron con encabezados de seguridad en el sitio (`serve.json`) y un build sin estilos críticos en línea. La nueva política CSP permitió a ZAP detectar dos debilidades residuales de riesgo medio, Z-01 y Z-02, que quedan documentadas como riesgo aceptado para el piloto: Angular inserta estilos de componente en línea y solo un servidor con nonce por respuesta puede evitarlo, y las fuentes de Google no admiten un atributo de integridad estable.'));

  el.push(h3('2.6 Pruebas de rendimiento'));
  el.push(p('Con Apache JMeter 5.6.3 se midieron tres tipos de carga. **Carga:** 50 usuarios concurrentes durante dos minutos sobre el sitio (seis vistas y sus recursos) y 50 usuarios sobre la API durante un minuto. **Estrés:** 500 usuarios sobre el sitio y 200 sobre la API. **Volumen:** Selenium con 200 productos y 500 ventas registrados (CP-21). Cada usuario de la API inicia sesión, valida su sesión y consulta productos y ventas con su token.'));
  el.push(tabla(['Métrica (sitio)', 'Carga', 'Estrés', 'Volumen', 'Umbral aceptable'], [
    ['Configuración', '50 usuarios, rampa 30 s, 120 s', '500 usuarios, rampa 20 s, 60 s', '200 productos y 500 ventas', '—'],
    ['Muestras', '8.644', '42.244', '5 operaciones', '—'],
    ['Tiempo promedio', '2,1 ms', '2,8 ms', '345 ms (promedio de 5 vistas)', '≤ 1.000 ms'],
    ['Percentil 95', '5 ms', '6 ms', 'máximo 756 ms', '≤ 2.000 ms'],
    ['Throughput', '72,2 solicitudes/s', '703,9 solicitudes/s', 'No aplica (un usuario)', '—'],
    ['Tasa de error', '0 %', '0 %', '0 %', '≤ 1 %']
  ], [22, 22, 22, 22, 12], { centrar: [1, 2, 3, 4], size: 15 }));
  el.push(leyenda('Tabla 15. Rendimiento del sitio. Fuente: JMeter 5.6.3 y prueba CP-21 de Selenium (06-12-2026).'));
  el.push(tabla(['Métrica (API)', 'Carga', 'Estrés', 'Volumen', 'Umbral aceptable'], [
    ['Configuración', '50 usuarios, rampa 10 s, 60 s', '200 usuarios, rampa 10 s, 60 s', 'No medido', '—'],
    ['Muestras', '1.330', '5.332', '—', '—'],
    ['Tiempo promedio', '17,1 ms', '16,9 ms', '—', '≤ 1.000 ms'],
    ['Percentil 95', '62 ms', '67 ms', '—', '≤ 2.000 ms'],
    ['Throughput', '23,1 solicitudes/s', '90,5 solicitudes/s', '—', '—'],
    ['Tasa de error', '0 %', '0 %', '—', '≤ 1 %']
  ], [22, 22, 22, 22, 12], { centrar: [1, 2, 3, 4], size: 15 }));
  el.push(leyenda('Tabla 16. Rendimiento de la API. Fuente: JMeter 5.6.3 (06-12-2026).'));
  el.push(figura(cap('JMeter_sitio_estres500.png'), 420));
  el.push(leyenda('Figura 5. Reporte de JMeter del estrés de 500 usuarios sobre el sitio (100 % de solicitudes correctas). Fuente: JMeter 5.6.3.'));
  el.push(p('**Interpretación.** Tasa de error = solicitudes fallidas ÷ total × 100; throughput = solicitudes ÷ segundos de prueba. Ningún escenario registró errores y todos cumplen los umbrales. En la API el inicio de sesión es lo más lento (promedio de 62 ms con 200 usuarios) porque la verificación BCrypt es deliberadamente costosa; las consultas autenticadas promedian 1 a 2 ms. Al pasar de 50 a 200 usuarios el rendimiento de la API casi se cuadruplicó (de 23 a 90 solicitudes por segundo) sin degradar los tiempos, y el sitio sostuvo 500 usuarios sin errores, por lo que no se observó un punto de quiebre ni un cuello de botella. Como referencia, la ejecución anterior de estrés extremo (1.000 usuarios sin pausas, Parcial 2) mostró tiempos de 0,5 s; no se repitió en esta versión. La demanda esperada de una cafetería es muy inferior a lo ensayado.'));

  el.push(h3('2.7 Registro y clasificación de defectos'));
  const defectos = [
    ['DEF-01', 'Aceptación (Parcial 3)', 'Los módulos internos se abrían sin sesión: el guard real quedaba anulado en las rutas.', 'Seguridad', 'Alta', 'Alta', 'Corregido (Parcial 3)'],
    ['DEF-02', 'Aceptación (Parcial 3)', 'Datos dañados en el almacenamiento local dejaban el Dashboard en blanco.', 'Funcional', 'Alta', 'Alta', 'Corregido (Parcial 3)'],
    ['DEF-03', 'Vitest (PU-04.9)', 'La compra con un producto repetido descontaba menos stock del cobrado.', 'Funcional', 'Media', 'Media', 'Corregido (Parcial 3)'],
    ['DEF-04', 'Aceptación (Parcial 3)', 'Horas en formato de 12 h («11:20 a. m.») en lugar de HH:mm.', 'Funcional', 'Baja', 'Baja', 'Corregido (Parcial 3)'],
    ['DEF-05', 'Interfaz (CP-19.1, AUT-RS-02)', 'La sesión era una bandera falsificable en el almacenamiento local.', 'Seguridad', 'Alta', 'Alta', 'Corregido (examen)'],
    ['DEF-06', 'Interfaz (CP-19.3, AUT-RS-02)', 'Credenciales admin/1234 dentro del JavaScript publicado.', 'Seguridad', 'Alta', 'Alta', 'Corregido (examen)'],
    ['DEF-07', 'Aceptación (Parcial 3)', 'El Dashboard no listaba cuáles productos tenían stock bajo.', 'Funcional', 'Media', 'Media', 'Corregido (Parcial 3)'],
    ['DEF-08', 'UAT (AUT-UX-01)', 'El formulario aceptaba un nombre de producto solo con espacios.', 'Funcional', 'Media', 'Media', 'Corregido (Parcial 3)'],
    ['DEF-09', 'UAT (AUT-UX-01)', 'El formulario aceptaba precios y stock con decimales.', 'Funcional', 'Media', 'Media', 'Corregido (Parcial 3)'],
    ['DEF-10', 'UAT (AUT-UX-01)', 'Los formularios no explicaban qué campo faltaba al guardar.', 'Usabilidad', 'Media', 'Media', 'Corregido (Parcial 3)'],
    ['DEF-11', 'UAT (AUT-UX-02)', '38 controles sin nombre accesible (botones de ícono y campos).', 'Usabilidad', 'Baja', 'Baja', 'Corregido (Parcial 3)'],
    ['DEF-12', 'UAT (AUT-UX-04)', 'No existía ayuda para quien usa el sistema por primera vez.', 'Usabilidad', 'Baja', 'Baja', 'Corregido (Parcial 3)'],
    ['DEF-13', 'UAT (AUT-UX-03)', 'Con «Desde» posterior a «Hasta» el reporte decía «No existen ventas».', 'Usabilidad', 'Baja', 'Baja', 'Corregido (Parcial 3)'],
    ['DEF-14', 'UAT (AUT-UX-05)', 'La fecha de la barra superior mostraba «De» con mayúscula.', 'Usabilidad', 'Baja', 'Baja', 'Corregido (Parcial 3)'],
    ['DEF-15', 'Vitest (EX-10 a EX-12, EX-22)', 'La compra aceptaba cantidades cero, negativas o decimales; una negativa aumentaba el stock.', 'Funcional', 'Alta', 'Alta', 'Corregido (examen)'],
    ['DEF-16', 'Vitest (EX-04 a EX-07)', 'El servicio de productos aceptaba precio o stock negativos, nombre vacío y duplicados (cierra DIF-01).', 'Funcional', 'Media', 'Media', 'Corregido (examen)'],
    ['DEF-17', 'Vitest (PI-02.0)', 'Formulario de ingreso con usuario y clave precargados y caja «Usuario demo».', 'Seguridad', 'Media', 'Media', 'Corregido (examen)'],
    ['DEF-18', 'JUnit (PI-C3)', 'API: una cantidad 1,5 se truncaba a 1 sin aviso.', 'Funcional', 'Media', 'Media', 'Corregido (examen)'],
    ['DEF-19', 'JUnit (PI-C6)', 'API: error de carga perezosa al listar ventas.', 'Funcional', 'Media', 'Media', 'Corregido (examen)'],
    ['DEF-20', 'Aceptación (AUT-RU-01)', 'El mensaje de error del ingreso no se mostraba tras la respuesta del servidor (aplicación sin zone.js).', 'Funcional', 'Media', 'Media', 'Corregido (examen)'],
    ['DEF-21', 'Aceptación (AUT-RU-01)', 'La API no habilitaba CORS para el origen del frontend.', 'Funcional', 'Media', 'Media', 'Corregido (examen)'],
    ['DEF-22', 'OWASP ZAP', 'Sitio sin CSP, sin protección contra clickjacking y sin nosniff.', 'Seguridad', 'Media', 'Media', 'Corregido (examen)'],
    ['DEF-23', 'SonarQube', '12 incidencias (3 errores, 9 code smells) y cobertura Java sin medir (cierra DIF-03).', 'Calidad', 'Media', 'Media', 'Corregido (examen)'],
    ['DEF-24', 'npm audit', '32 vulnerabilidades de dependencias (4 críticas).', 'Seguridad', 'Alta', 'Alta', 'Parcial (11 de desarrollo)'],
    ['DEF-25', 'OWASP ZAP', 'CSP con unsafe-inline y fuentes externas sin integridad.', 'Seguridad', 'Media', 'Baja', 'Abierto (riesgo aceptado)']
  ];
  el.push(p('El registro es **acumulado del semestre**: DEF-01 a DEF-14 provienen de los Parcial 2 y 3, y DEF-15 a DEF-25 son los hallazgos de esta evaluación; DEF-05 y DEF-06, que se dejaron abiertos en el Parcial 3 por requerir un backend, se cierran ahora. Los hallazgos diferidos del Parcial 3 DIF-01 (nombres duplicados) y DIF-03 (contraste y teclado) también quedaron resueltos; permanecen DIF-02 (aviso al restaurar datos dañados) y DIF-04 (Firefox).'));
  el.push(tabla(['ID', 'Origen', 'Descripción', 'Tipo', 'Severidad', 'Prioridad', 'Estado'], defectos, [7, 17, 35, 10, 9, 9, 13], { centrar: [0, 4, 5], estado: [6], size: 14 }));
  el.push(leyenda('Tabla 17. Registro y clasificación acumulada de defectos (agosto a diciembre de 2026). Fuente: planillas de defectos de los Parcial 2 y 3 y elaboración propia.'));
  el.push(p('**Resumen.** Se registraron 25 defectos en el semestre. Por origen: interfaz y aceptación 15, Vitest 4, JUnit 2, OWASP ZAP 2, SonarQube 1 y npm audit 1. Por tipo: funcional 12, seguridad 7, usabilidad 5 y calidad 1. Por severidad: alta 6, media 14 y baja 5. Están corregidos 23, uno parcialmente (dependencias de desarrollo) y uno abierto como riesgo aceptado.'));

  el.push(h3('2.8 Indicadores y métricas del proceso de pruebas'));
  el.push(tabla(['Dimensión', 'Indicador', 'Fórmula', 'Meta', 'Real', 'Decisión'], [
    ['Rendimiento del equipo', 'Avance de ejecución', 'Casos ejecutados ÷ planificados × 100', '100 %', `${pct(planificados, planificados)} (${planificados}/${planificados})`, 'Cumplido; se cierra la ejecución'],
    ['Rendimiento del equipo', 'Cumplimiento del cronograma', 'Actividades a tiempo ÷ planificadas × 100', '100 %', '100 % (9/9 ejecutadas en la fecha)', 'Cumplido; queda la presentación'],
    ['Calidad del proceso', 'Tasa de aprobación inicial', 'Casos aprobados ÷ ejecutados × 100', '≥ 95 %', `${pct(aprobInicial, ejecInicial)} (${aprobInicial}/${ejecInicial})`, 'Bajo la meta: se activa el plan de mejora'],
    ['Calidad del proceso', 'Tasa de aprobación final', 'Casos aprobados ÷ ejecutados × 100', '≥ 95 %', `${pct(planificados - 1, planificados)} (${planificados - 1}/${planificados}; 1 condicionado)`, 'Cumple; el condicionado depende de Firefox'],
    ['Calidad del proceso', 'Corrección de defectos (acumulado)', 'Defectos corregidos ÷ detectados × 100', '100 %', '92,0 % (23/25)', 'Pendientes: DEF-24 (dependencias de desarrollo) y DEF-25 (CSP)'],
    ['Entregables', 'Entregables completados', 'Completados ÷ comprometidos × 100', '100 %', '100 % (3/3 informes)', 'Informes entregados; la aceptación la determina la docente']
  ], [14, 16, 24, 8, 18, 20], { centrar: [3], size: 14 }));
  el.push(leyenda('Tabla 18. Indicadores del proceso de pruebas. Fuente: elaboración propia.'));
  el.push(p('**Decisión principal.** Según la tasa de aprobación final (99,2 %) y el cumplimiento de los criterios de la tabla 3, se recomienda **liberar con condiciones** para un piloto supervisado y no liberar aún para producción pública, porque faltan la validación en Firefox y la prueba con usuarios reales, y porque dos alertas medias de ZAP siguen abiertas.'));
  return el;
}

// ============================================================ INFORME 3
function informe3() {
  const el = [];
  el.push(h2('Informe 3. Plan de mejora'));
  el.push(h3('3.1 Propuestas de mejora para las pruebas fallidas'));
  el.push(tabla(['Prueba fallida', 'Defecto', 'Causa probable', 'Propuesta de mejora para el equipo de desarrollo', 'Severidad'], [
    ['CP-19.1, AUT-RS-02', 'DEF-05', 'La sesión se decidía en el cliente con una bandera editable.', 'Autenticar en el servidor y emitir un token firmado; el guard consulta al servidor y falla cerrado.', 'Alta'],
    ['CP-19.3, AUT-RS-02', 'DEF-06', 'La comparación de usuario y clave estaba en el código del cliente.', 'Mover la verificación al backend con contraseña con hash BCrypt.', 'Alta'],
    ['EX-10, EX-11, EX-12, EX-22', 'DEF-15', 'La compra solo validaba stock, no el valor de la cantidad.', 'Validar en el servicio que la cantidad sea entera ≥ 1 y rechazar la venta completa.', 'Alta'],
    ['EX-04, EX-05, EX-06, EX-07', 'DEF-16', 'Las reglas del producto vivían solo en el formulario.', 'Validar nombre, precio, stock y duplicados también en el servicio.', 'Media'],
    ['PI-02.0', 'DEF-17', 'Valores por defecto del formulario y caja de demostración.', 'Eliminar los valores precargados y la caja «Usuario demo».', 'Media'],
    ['PI-C3, PI-C6', 'DEF-18, DEF-19', 'Deserialización que trunca decimales y carga perezosa fuera de la transacción.', 'Lectura estricta de enteros y carga explícita de los ítems.', 'Media'],
    ['AUT-RU-01 (integración)', 'DEF-20, DEF-21', 'Estado del login sin signals en una aplicación sin zone.js; CORS sin configurar.', 'Usar signals y definir CORS para el origen del frontend.', 'Media'],
    ['ZAP, Sonar, npm audit', 'DEF-22 a DEF-25', 'Configuración de hosting y dependencias sin revisar.', 'Encabezados de seguridad, corrección de incidencias y actualización de dependencias; alojar fuentes en el sitio.', 'Media / Alta']
  ], [17, 9, 27, 37, 10], { centrar: [1, 4], size: 14 }));
  el.push(leyenda('Tabla 19. Propuestas de mejora. Fuente: elaboración propia.'));

  el.push(h3('3.2 Cuatro mejoras priorizadas y corrección del sistema'));
  el.push(p('Se eligieron las cuatro propuestas de mayor severidad e impacto sobre acceso e integridad del inventario, que además pueden verificarse con pruebas repetibles. Además se aplicaron correcciones complementarias (DEF-18 a DEF-23), que figuran en el registro de defectos.'));
  el.push(tabla(['N.º', 'Mejora', 'Defecto', 'Criterio de priorización', 'Cambio realizado (archivo / método)'], [
    ['1', 'Autenticación verificada en el servidor (JWT firmado y BCrypt)', 'DEF-05, DEF-06', 'Severidad alta: acceso sin sesión válida y credenciales visibles.', '`AuthController.login()`, `JwtServicio`, `JwtFiltro`, `SeguridadConfig` (coffe); `auth.service.ts`, `auth.guard.ts`, `login.ts` (front)'],
    ['2', 'Validación de cantidades en la compra', 'DEF-15', 'Severidad alta: altera inventario y caja.', '`registrarVenta()` en `cafeteria.service.ts`; `VentaService.registrar()` y `VentaController.entero()`'],
    ['3', 'Validación de datos del producto en el servicio', 'DEF-16', 'Las reglas no pueden depender solo del formulario.', '`validarProducto()` y `crearProducto()/actualizarProducto()` en `cafeteria.service.ts`; `ProductoService.validar()`; `producto-list.ts` (`guardar()`)'],
    ['4', 'Formulario de ingreso sin credenciales visibles', 'DEF-17', 'Mitigación sugerida en la retroalimentación del Parcial 3.', '`login.ts` (valores iniciales), `login.html` (caja demo) y `login.scss`']
  ], [5, 22, 9, 24, 40], { centrar: [0, 2], size: 14 }));
  el.push(leyenda('Tabla 20. Cuatro mejoras priorizadas. Fuente: elaboración propia.'));

  el.push(h3('3.3 Reejecución de las pruebas fallidas'));
  el.push(tabla(['Mejora', 'Prueba', 'Resultado antes', 'Resultado después', 'Evidencia'], [
    ['1', 'CP-19.1 (y CP-19.3, AUT-RS-02)', 'Falla', 'Prueba válida', 'Surefire (Maven) y figuras 1 y 2'],
    ['2', 'EX-11 (y EX-10, EX-12, EX-22)', 'Falla', 'Prueba válida', 'vitest_examen_ANTES / DESPUES.txt'],
    ['3', 'EX-04 (y EX-05, EX-06, EX-07)', 'Falla', 'Prueba válida', 'vitest_examen_ANTES / DESPUES.txt'],
    ['4', 'PI-02.0', 'Falla', 'Prueba válida', 'vitest_M4_ANTES.txt y vitest_completo_DESPUES.txt']
  ], [9, 33, 14, 17, 27], { centrar: [0, 2, 3], estado: [2, 3] }));
  el.push(leyenda('Tabla 21. Reejecución de pruebas por mejora. Fuente: elaboración propia a partir de las ejecuciones registradas.'));
  el.push(p('En total pasaron de «Falla» a «Prueba válida» las pruebas CP-19.1, CP-19.3, AUT-RS-02, EX-04 a EX-07, EX-10 a EX-12, EX-22, PI-02.0, PI-C3 y PI-C6. La prueba PI-02.0 se ejecutó sobre una copia del código previo al examen para demostrar que fallaba (recibía los valores `admin` y `1234` en lugar de campos vacíos). **Indicadores antes y después:** casos fallidos 13 → 0 (más PI-02.0, ejecutada sobre el código previo); Quality Gate fallido → aprobado; cobertura 66,9 % → 93,0 %; deuda técnica 51 min → 0 min; vulnerabilidades de dependencias 32 → 11 (en producción 1 → 0); alertas de ZAP originales 3 → 0.'));

  el.push(h3('3.4 Lecciones aprendidas, buenas prácticas y normativa'));
  el.push(p('**Lecciones aprendidas.** Las reglas de negocio no pueden depender solo de los formularios: probar el servicio sin interfaz reveló que una cantidad negativa aumentaba el stock. La integración con un servidor real expuso defectos que las pruebas unitarias no veían (CORS y el mensaje de error sin zone.js), por lo que en adelante se ejecutará la prueba de aceptación en el navegador después de cada cambio de arquitectura. Repetir las herramientas tras cada corrección es necesario: la nueva política de seguridad mostró debilidades que antes quedaban ocultas.'));
  el.push(p('**Buenas prácticas para el proceso de pruebas.** Escribir primero la prueba que falla y conservar su evidencia; mantener un identificador estable por caso; automatizar lo repetible y reservar lo manual para el juicio humano; medir cobertura en todas las capas; registrar las mediciones con fecha y rotular las líneas base; y no confundir una captura de pantalla con una figura generada.'));
  el.push(p('**Normativa aplicada.** ISO/IEC 25010 (modelo de calidad del producto): se usaron las características de adecuación funcional (corrección de las reglas de compra y producto), seguridad (autenticidad y confidencialidad), eficiencia de desempeño (tiempos y capacidad) y mantenibilidad (deuda técnica y complejidad). ISO/IEC/IEEE 29119 (pruebas de software): se siguió su estructura de plan de pruebas, diseño de casos con técnicas de partición de equivalencia, valores límite y tabla de decisión, y registro de resultados. OWASP Top 10:2021: A07 (fallas de identificación y autenticación) para las mejoras 1 y 4, A04 (diseño inseguro) para las validaciones de las mejoras 2 y 3, A05 (configuración de seguridad incorrecta) para las cabeceras HTTP y A06 (componentes vulnerables) para npm audit.'));
  return el;
}

// ============================================================ conclusiones, bibliografía y anexos
function cierre() {
  const el = [];
  el.push(h1('Conclusiones'));
  el.push(p(`El plan permitió verificar con evidencia repetible el comportamiento conjunto del ingreso de productos y del ingreso de compra. De los ${N.registro} casos del registro, 10 fallaron en la ejecución inicial (8 en el frontend y 2 en el backend) y, con los 3 casos de seguridad de interfaz y de aceptación que también fallaban, los 13 resultaron «Prueba válida» tras las cuatro mejoras principales y las correcciones complementarias. La falla más relevante para el negocio fue que las reglas vivían solo en los formularios: la compra aceptaba cantidades negativas que aumentaban el stock. Trasladarlas a la capa de servicio, en el frontend y en el backend, es la mejora de mayor valor para la integridad del inventario y de la caja.`));
  el.push(p('La autenticación vulnerable, abierta desde el Parcial 2, se cerró construyendo un backend con contraseñas con hash BCrypt y sesión con token firmado: la bandera falsificable y las credenciales visibles desaparecieron del código publicado. Las herramientas confirmaron el resultado: SonarQube terminó con el Quality Gate aprobado, 0 errores, 0 code smells, 0 vulnerabilidades, deuda nula y 93,0 % de cobertura; OWASP ZAP dejó de reportar las tres alertas originales; las vulnerabilidades de dependencias bajaron de 32 a 11, ninguna crítica ni presente en el sitio publicado; y JMeter no registró errores, con un percentil 95 de 5 ms en el sitio con 50 usuarios y de 67 ms en la API con 200 usuarios. Las limitaciones son que todas las pruebas las ejecutó el propio equipo, que Firefox no se validó y que persisten dos alertas medias de ZAP.'));
  el.push(p('**Balance del semestre.** Entre el 22 de agosto y el 7 de diciembre de 2026 el proyecto pasó de un plan de pruebas sin código ejecutable a 208 pruebas automatizadas (109 de Vitest, 35 de JUnit, 43 de Selenium y 21 de aceptación) frente a las 104 del Parcial 2, a 25 defectos registrados de los cuales 23 están corregidos, y a un sistema con backend, autenticación verificable y Quality Gate aprobado. Los hallazgos de cada entrega alimentaron la siguiente: el Parcial 2 reveló los defectos de sesión que el Parcial 3 dejó abiertos a propósito y que esta evaluación cerró con el backend.'));
  el.push(h2('Dictamen del equipo'));
  el.push(p('El equipo emite el siguiente dictamen: **CoffeeFlow se certifica con condiciones para un piloto supervisado y no se certifica para producción pública.** Los criterios de aceptación del plan (tabla 3) se cumplen: no hay casos críticos fallidos ni defectos de severidad alta abiertos, la sesión se verifica en el servidor, no hay credenciales en el cliente, ZAP no reporta alertas altas, el rendimiento cumple los umbrales y el Quality Gate está aprobado. La excepción que el Parcial 3 hizo respecto del plan ya no es necesaria para esos criterios; subsisten las siguientes condiciones para la salida pública.'));
  el.push(tabla(['Condición', 'Motivo', 'Responsable'], [
    ['C1. Validar en Firefox y en un dispositivo móvil real.', 'RNF-03 no pudo verificarse: Firefox no está instalado en el equipo de pruebas.', 'Equipo de pruebas'],
    ['C2. Realizar una prueba Beta con usuarios reales de una cafetería.', 'Falta evidencia de uso por personas sin capacitación.', 'Equipo de pruebas y cliente'],
    ['C3. Reemplazar la contraseña inicial y la clave de firma por secretos propios de cada entorno.', 'Ambos tienen un valor por defecto definido por el equipo para el piloto; deben sustituirse con COFFEEFLOW_ADMIN_PASSWORD y COFFEEFLOW_JWT_SECRET.', 'Desarrollo y operaciones'],
    ['C4. Migrar el catálogo y las ventas a la API y resolver las alertas residuales de ZAP.', 'Hoy el inventario vive en el navegador; la CSP exige unsafe-inline y las fuentes externas carecen de integridad.', 'Desarrollo']
  ], [36, 46, 18]));
  el.push(leyenda('Tabla 22. Condiciones para la salida pública. Fuente: elaboración propia.'));
  el.push(p('**Recomendación final:** liberar el sistema para un piloto supervisado en una cafetería, cumplir C1 a C4 antes de abrirlo al público y mantener la ejecución de las suites completas en cada cambio.'));

  el.push(h1('Bibliografía'));
  [
    'Angular Team. (2026). __Angular documentation__. Google. https://angular.dev',
    'Apache Software Foundation. (2023). __Apache JMeter user manual__ (versión 5.6.3). https://jmeter.apache.org/usermanual/',
    'International Organization for Standardization. (2023). __ISO/IEC 25010:2023 Systems and software engineering — Product quality model__. ISO.',
    'International Organization for Standardization. (2022). __ISO/IEC/IEEE 29119-1:2022 Software and systems engineering — Software testing — Part 1: General concepts__. ISO.',
    'Jones, M., Bradley, J. y Sakimura, N. (2015). __JSON Web Token (JWT)__ (RFC 7519). Internet Engineering Task Force. https://www.rfc-editor.org/rfc/rfc7519',
    'OWASP Foundation. (2021). __OWASP Top 10:2021__. https://owasp.org/Top10/',
    'OWASP ZAP Project. (2026). __ZAP documentation__ (versión 2.17). https://www.zaproxy.org/docs/',
    'Pivotal Software. (2026). __Spring Boot reference documentation__ (versión 4.1). https://docs.spring.io/spring-boot/',
    'Selenium Project. (2026). __Selenium WebDriver documentation__. https://www.selenium.dev/documentation/',
    'SonarSource. (2026). __SonarQube documentation__ (versión 26.9). https://docs.sonarsource.com/sonarqube/',
    'The JUnit Team. (2026). __JUnit 5 user guide__. https://junit.org/junit5/docs/current/user-guide/',
    'Vitest Team. (2026). __Vitest guide__. https://vitest.dev/guide/'
  ].forEach(t => el.push(new Paragraph({ children: L.runs(t, { size: 22 }), spacing: { line: 360, after: 120 }, indent: { left: 567, hanging: 567 }, alignment: AlignmentType.LEFT })));

  el.push(h1('Anexos'));
  el.push(h2('Anexo A. Planilla del plan de pruebas'));
  el.push(p('Las planillas oficiales anexas al examen no estaban disponibles al redactar este informe; el equipo consolidó el plan en el siguiente formato, que reúne los campos exigidos.'));
  el.push(tabla(['Campo del plan', 'Contenido', 'Sección'], [
    ['Objetivo', 'Verificar la integración de los módulos de ingreso de productos e ingreso de compra y la autenticación que los protege.', '1.1'],
    ['Alcance', 'Servicios, pantallas y API de ambos módulos; seguridad, rendimiento y calidad estática. Fuera: Firefox, Beta con usuarios reales, accesibilidad.', '1.2'],
    ['Criterios', 'Aceptación, rechazo y finalización medibles (tabla 3).', '1.3'],
    ['Recursos', 'Dos integrantes; Eclipse, Maven, JUnit, Vitest, Selenium, SonarQube, ZAP y JMeter.', '1.4'],
    ['Tipos de pruebas', '14 escenarios: 12 automatizados y 2 manuales.', '1.5'],
    ['Organización', 'Roles de diseño, automatización, análisis y corrección.', '1.6'],
    ['Trazabilidad', 'Matriz de 10 segmentos por 14 escenarios.', '1.7'],
    ['Cronograma', '10 actividades con fecha de inicio, fin y estado.', '1.8']
  ], [20, 68, 12], { centrar: [2] }));
  el.push(leyenda('Tabla A1. Planilla consolidada del plan de pruebas. Fuente: elaboración propia.'));

  el.push(h2('Anexo B. Registro de casos de prueba'));
  el.push(tabla(['Id', 'Seg.', 'Tipo', 'Método', 'Descripción del caso', 'Req.', 'Inicial', 'Final'],
    CASOS.map(k => [k[0], k[1], k[2], k[3], k[5], k[6], estado(k[0], 'antes'), estado(k[0], 'despues')]),
    [7, 7, 9, 9, 36, 10, 11, 11], { centrar: [0, 1, 5, 6, 7], estado: [6, 7], size: 14 }));
  el.push(leyenda('Tabla B1. Registro de casos de prueba del plan (ejecución inicial y final). Los casos CP, AUT y MAN se registran en las tablas 9 a 12. Fuente: elaboración propia.'));

  el.push(h2('Anexo C. Planilla del plan de mejora'));
  el.push(tabla(['Mejora', 'Defecto', 'Pruebas fallidas', 'Corrección', 'Resultado'], [
    ['1. Autenticación en servidor', 'DEF-05, DEF-06', 'CP-19.1, CP-19.3, AUT-RS-02', 'Backend con JWT y BCrypt; guard que consulta al servidor', 'Prueba válida'],
    ['2. Cantidades en la compra', 'DEF-15', 'EX-10, EX-11, EX-12, EX-22', 'Cantidad entera ≥ 1 en front y API', 'Prueba válida'],
    ['3. Datos del producto', 'DEF-16', 'EX-04, EX-05, EX-06, EX-07', 'Validación en el servicio y en la API', 'Prueba válida'],
    ['4. Formulario sin credenciales', 'DEF-17', 'PI-02.0', 'Valores iniciales vacíos y sin caja demo', 'Prueba válida']
  ], [24, 10, 24, 30, 12], { estado: [4] }));
  el.push(leyenda('Tabla C1. Planilla del plan de mejora. Fuente: elaboración propia.'));

  el.push(h2('Anexo D. Reportes de SonarQube, OWASP ZAP y herramienta de rendimiento'));
  el.push(p('Los informes completos se conservan en la carpeta de evidencias del proyecto: `resultados-sonar/` y `entrega-examen/evidencias/sonar_*` (SonarQube), `entrega-examen/evidencias/ZAP_ANTES.html` y `ZAP_DESPUES.html` (OWASP ZAP), `pruebas-carga/resultados*/` (JMeter), `entrega-examen/evidencias/surefire/` (Maven) y `pruebas-aceptacion/resultados/ciclo5_examen/` (aceptación). Las figuras 3 a 5 resumen los tres reportes.'));
  el.push(figura(cap('JMeter_api_estres200.png'), 420));
  el.push(leyenda('Figura D1. Reporte de JMeter del estrés de 200 usuarios sobre la API. Fuente: JMeter 5.6.3.'));
  return el;
}

const hijos = [...portada, ...indice, ...intro, ...informe1(), ...informe2(), ...informe3(), ...cierre()];
const doc = documento(hijos, 'Informe Final – Evaluación Final Transversal – CoffeeFlow');
Packer.toBuffer(doc).then(b => {
  fs.mkdirSync('../informe', { recursive: true });
  fs.writeFileSync('../informe/Informe_Examen_CoffeeFlow.docx', b);
  console.log('docx generado', b.length);
});

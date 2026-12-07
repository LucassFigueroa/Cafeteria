// Informe 1: Plan de pruebas (objetivo, alcance, criterios, recursos, tipos, planificación, matriz y cronograma).
const L = require('./lib.js');
const { p, h2, h3, punto, leyenda, tabla } = L;
const { SEGMENTOS, CASOS } = require('./datos.js');

module.exports = function plan(R) {
  const el = [];

  el.push(h2('2.2 Informe 1: Plan de pruebas'));

  el.push(h3('2.2.1 Objetivo del plan de pruebas'));
  el.push(p('El objetivo del plan de pruebas es verificar, mediante pruebas unitarias y de integración entre el módulo de ingreso de productos y el módulo de ingreso de compra de CoffeeFlow, que el sistema cumple los requisitos funcionales de ambos módulos, que el descuento de stock y el cálculo de totales se mantienen consistentes cuando un módulo modifica los datos del otro y que la autenticación protege el acceso a ambos. Además, el plan busca identificar los defectos de mayor gravedad, proponer su corrección y demostrar con una nueva ejecución que cada corrección resuelve la falla (resultado «Prueba válida»).'));
  el.push(p('Los objetivos específicos son los siguientes:'));
  el.push(punto('Comprobar cada regla de negocio del ingreso de productos (nombre, categoría, precio, stock, estado) tanto en la interfaz como en la capa de servicio.'));
  el.push(punto('Comprobar cada regla del ingreso de compra (cantidad, stock disponible, producto activo, total y persistencia) y su coherencia con el catálogo.'));
  el.push(punto('Comprobar que editar, desactivar o eliminar un producto produce el efecto esperado sobre las compras nuevas y sobre el historial de compras.'));
  el.push(punto('Evaluar seguridad, rendimiento y calidad estática del código con herramientas de la industria y corregir las debilidades que las pruebas evidencien.'));

  el.push(h3('2.2.2 Alcance de las pruebas'));
  el.push(p('El alcance se define sobre los segmentos del sistema que muestra la tabla 1. Se prueban el servicio de productos y el servicio de compra del frontend Angular, sus pantallas, la autenticación y la API REST del backend Spring Boot (productos, compra y autenticación). Los segmentos S1 a S8 se verifican con pruebas funcionales y el segmento S9 con herramientas de análisis estático y dinámico.'));
  el.push(tabla(['Id', 'Segmento a probar', 'Componentes'], SEGMENTOS.map(s => [s[0], s[1], s[2]]), [6, 34, 60]));
  el.push(leyenda('Tabla 1. Segmentos del sistema bajo prueba. Fuente: elaboración propia.'));
  el.push(p('**Fuera de alcance:** el módulo de reportes y el dashboard solo se verifican de forma indirecta mediante la regresión de las entregas anteriores; no se prueban la accesibilidad con lectores de pantalla, la compatibilidad con Firefox (el equipo de pruebas no dispone de ese navegador instalado, por lo que la validación se limita a Chrome y Edge) ni la participación de usuarios reales en una prueba Beta, que se declara como actividad pendiente en la sección de conclusiones.'));

  el.push(h3('2.2.3 Criterios de aceptación o rechazo'));
  el.push(p('Los criterios se establecieron antes de ejecutar las pruebas y se aplican a cada caso y al sistema en su conjunto.'));
  el.push(tabla(['Nivel', 'Criterio de aceptación', 'Criterio de rechazo'], [
    ['Caso de prueba', 'El resultado obtenido coincide con el resultado esperado y no se registran errores en consola ni excepciones no controladas.', 'El resultado difiere del esperado, el sistema altera datos que debía proteger o se produce una excepción no controlada.'],
    ['Módulo (productos / compra)', '100 % de los casos críticos y funcionales aprobados; ningún defecto de severidad alta abierto.', 'Cualquier caso crítico fallido o un defecto alto sin corrección.'],
    ['Seguridad', 'Sin credenciales en el código del cliente, sesión verificada en el servidor y sin alertas de riesgo alto en ZAP; dependencias sin vulnerabilidades críticas aplicables.', 'Acceso a módulos internos sin sesión válida, credenciales visibles o una alerta alta sin mitigar.'],
    ['Rendimiento', 'Carga esperada (50 usuarios): 0 % de errores y percentil 95 menor o igual a 2 s en las páginas y las operaciones de la API.', 'Errores superiores a 1 % o percentil 95 mayor a 2 s con la carga esperada.'],
    ['Calidad estática', 'Quality Gate «Passed», 0 vulnerabilidades, 0 puntos críticos de seguridad, duplicación menor a 3 % y cobertura mayor o igual a 80 %.', 'Quality Gate fallido, vulnerabilidades abiertas o cobertura inferior a 80 %.']
  ], [18, 41, 41]));
  el.push(leyenda('Tabla 2. Criterios de aceptación y rechazo. Fuente: elaboración propia.'));
  el.push(p('La severidad de los defectos se clasifica como **alta** (compromete datos, dinero o acceso), **media** (comportamiento incorrecto con alternativa) o **baja** (estético o de formato). Un defecto de severidad alta o media abierto impide aceptar el módulo afectado.'));

  el.push(h3('2.2.4 Recursos para el desarrollo de las pruebas'));
  el.push(p('El equipo está formado por dos integrantes que se reparten las actividades según la tabla 3. Los recursos técnicos corresponden a software de código abierto o de uso gratuito.'));
  el.push(tabla(['Recurso', 'Detalle', 'Uso en el plan'], [
    ['Humano', 'Lucas Figueroa (Estudiante 1) y Santiago Serrano (Estudiante 2)', 'Diseño, ejecución, análisis y corrección'],
    ['Eclipse + Maven + JUnit 5', 'Proyectos `coffe` (backend) y `pruebas-selenium` (UI)', 'Pruebas unitarias, de integración y de interfaz automatizadas'],
    ['Selenium WebDriver 4 y Chrome / Edge', 'Patrón Page Object y script de aceptación en Python', 'Pruebas funcionales de interfaz'],
    ['Vitest 4 + jsdom', '`ng test` (Angular 21)', 'Pruebas unitarias y de integración del frontend'],
    ['Mockito, Spring Boot Test, MockMvc, H2', 'Backend Spring Boot 4.1.1, Java 21', 'Aislamiento de dependencias y base de datos en memoria'],
    ['SonarQube 26.9', 'Servidor local, proyecto `coffeeflow`', 'Análisis estático, cobertura y deuda técnica'],
    ['OWASP ZAP 2.17 y npm audit', 'Escaneo del sitio y de las dependencias', 'Seguridad (OWASP A05, A06, A07)'],
    ['Apache JMeter 5.6.3', 'Escenarios de carga y estrés', 'Rendimiento'],
    ['Ambientes', 'Alfa: `ng serve` en 4200; Beta: build de producción en 8080; API en 8081', 'Ejecución de los casos']
  ], [24, 41, 35]));
  el.push(leyenda('Tabla 3. Recursos del plan de pruebas. Fuente: elaboración propia.'));

  el.push(h3('2.2.5 Tipos de pruebas a realizar y decisión entre ejecución automática y manual'));
  el.push(p('Se contemplan pruebas unitarias (una función o clase con sus dependencias simuladas), pruebas de integración (módulos reales que colaboran: productos con compra, interfaz con servicio, API con base de datos), pruebas funcionales de interfaz, pruebas de seguridad, pruebas de rendimiento y análisis estático. La decisión entre ejecución automática y manual se resume en la tabla 4.'));
  el.push(tabla(['Tipo de prueba', 'Método', 'Justificación'], [
    ['Unitarias de servicios (front y backend)', 'Automática', 'Son deterministas, rápidas y se repiten en cada cambio; automatizarlas protege contra regresiones y permite medir cobertura.'],
    ['Integración productos ↔ compra', 'Automática', 'Requiere crear datos, vender y consultar el resultado muchas veces; manualmente sería lento y propenso a omitir combinaciones.'],
    ['Integración de la API (HTTP + JPA + H2)', 'Automática', 'Verifica códigos de estado y persistencia sin depender de un navegador; el entorno es reproducible.'],
    ['Funcionales de interfaz (Selenium)', 'Automática', 'Los flujos críticos (ingresar un producto, vender, cerrar sesión) se ejecutan en cada versión en Chrome y Edge.'],
    ['Seguridad, rendimiento y estática', 'Automática', 'Las herramientas generan métricas comparables entre ejecuciones; no son replicables a mano.'],
    ['Exploratorias de usabilidad (MAN)', 'Manual', 'Evalúan claridad de mensajes, legibilidad y recuperación ante fallas, aspectos de percepción que un script no puede juzgar.'],
    ['Falla de infraestructura (servidor detenido)', 'Manual', 'Exige detener y reiniciar el servidor, una operación de entorno que se controla mejor a mano.']
  ], [30, 14, 56], { centrar: [1] }));
  el.push(leyenda('Tabla 4. Tipos de prueba y método de ejecución. Fuente: elaboración propia.'));

  el.push(h3('2.2.6 Planificación y organización'));
  el.push(p('El trabajo se organiza en cinco fases: diseño de casos, ejecución inicial, análisis de resultados, corrección y reejecución. El responsable de cada actividad, las dependencias y los riesgos se detallan a continuación.'));
  el.push(tabla(['Fase', 'Responsable', 'Entregable', 'Riesgo y mitigación'], [
    ['1. Diseño de casos', 'Estudiante 1 y 2', 'Inventario de casos y matriz de trazabilidad', 'Requisitos ambiguos: se toma como fuente el listado RF/RNF del Parcial 1.'],
    ['2. Ejecución inicial', 'Estudiante 2', 'Registro de casos con resultados «antes»', 'Datos contaminados entre casos: cada caso limpia almacenamiento y usa base en memoria.'],
    ['3. Análisis', 'Estudiante 1', 'Registro de defectos y severidad', 'Falsos positivos de herramientas: se revisa cada alerta antes de clasificarla.'],
    ['4. Corrección', 'Estudiante 1 y 2', 'Cuatro mejoras implementadas', 'Regresiones: se ejecuta la suite completa tras cada cambio.'],
    ['5. Reejecución', 'Estudiante 2', 'Resultados «después» y análisis comparativo', 'Entorno distinto al inicial: se usan los mismos ambientes y versiones.']
  ], [17, 15, 28, 40]));
  el.push(leyenda('Tabla 5. Planificación y organización. Fuente: elaboración propia.'));

  el.push(h3('2.2.7 Matriz de trazabilidad entre las pruebas y los segmentos a probar'));
  el.push(p('La tabla 6 relaciona cada grupo de casos con los segmentos que cubre y con los requisitos del listado del Parcial 1 que verifica. Todos los segmentos tienen al menos un caso asociado.'));
  // agrupar por prefijo
  const grupos = [
    ['EX-01 a EX-07', 'Unitarias de ingreso de productos (front)', ['S1', 'S2'], 'RF-09, RF-11, RF-12, RF-15'],
    ['EX-08 a EX-12', 'Unitarias de ingreso de compra (front)', ['S3'], 'RF-18, RF-20'],
    ['EX-13 a EX-22', 'Integración productos ↔ compra (front)', ['S1', 'S3', 'S5'], 'RF-09, RF-11, RF-12, RF-19, RF-20'],
    ['PU-P1 a PU-P6', 'Unitarias de productos (backend)', ['S7'], 'RF-09, RF-12, RF-15'],
    ['PU-V1 a PU-V7', 'Unitarias de compra (backend)', ['S8'], 'RF-18, RF-19, RF-20'],
    ['PI-C1 a PI-C8', 'Integración API productos ↔ compra', ['S5', 'S7', 'S8'], 'RF-09, RF-11, RF-12, RF-15, RF-19, RF-20'],
    ['PU-06, PU-07, PI-02, PI-A1 a PI-A9', 'Autenticación (front y API)', ['S6'], 'RF-01, RF-02, RF-04, RNF-05, RNF-06'],
    ['CP-07 a CP-16 (Selenium)', 'Interfaz de productos y compra', ['S2', 'S4', 'S5'], 'RF-09 a RF-20'],
    ['CP-19 (Selenium) y AUT-RS-01/02', 'Seguridad de la sesión en el navegador', ['S6'], 'RF-04, RNF-05, RNF-06'],
    ['AUT-RU, AUT-PN, AUT-RS, AUT-UX', 'Aceptación de punta a punta', ['S2', 'S4', 'S5', 'S6'], 'RF-01 a RF-23'],
    ['MAN-01 a MAN-04', 'Exploratorias manuales', ['S2', 'S4', 'S6'], 'RF-15, RF-20, RNF usabilidad'],
    ['SonarQube, ZAP, npm audit, JMeter', 'Atributos de calidad', ['S9'], 'RNF-01 a RNF-14']
  ];
  el.push(tabla(['Casos', 'Descripción', ...SEGMENTOS.map(s => s[0]), 'Requisitos'],
    grupos.map(g => [g[0], g[1], ...SEGMENTOS.map(s => g[2].includes(s[0]) ? '●' : ''), g[3]]),
    [17, 21, 4.2, 4.2, 4.2, 4.2, 4.2, 4.2, 4.2, 4.2, 4.2, 17], { centrar: [2, 3, 4, 5, 6, 7, 8, 9, 10], size: 15 }));
  el.push(leyenda('Tabla 6. Matriz de trazabilidad pruebas ↔ segmentos. Fuente: elaboración propia.'));

  el.push(h3('2.2.8 Cronograma de actividades'));
  el.push(p('El cronograma de la tabla 7 distribuye las actividades en jornadas de trabajo. Las pruebas se ejecutaron en el orden indicado y los resultados del capítulo 2.3 corresponden a esa secuencia.'));
  el.push(tabla(['N.º', 'Actividad', 'Responsable', 'Jornada', 'Estado'], [
    ['1', 'Revisión de la pauta, de la retroalimentación del Parcial 3 y del código', 'Ambos', '1', 'Completada'],
    ['2', 'Diseño del inventario de casos y de la matriz de trazabilidad', 'Ambos', '1', 'Completada'],
    ['3', 'Ejecución inicial: pruebas unitarias y de integración del frontend', 'Estudiante 2', '2', 'Completada'],
    ['4', 'Implementación del backend y de sus pruebas JUnit', 'Estudiante 1', '2 a 3', 'Completada'],
    ['5', 'Ejecución de la suite Selenium en Eclipse/Maven y del ciclo de aceptación', 'Estudiante 2', '3', 'Completada'],
    ['6', 'Análisis estático, seguridad y rendimiento (repetidos)', 'Estudiante 1', '4', 'Completada'],
    ['7', 'Pruebas exploratorias manuales (MAN-01 a MAN-04)', 'Ambos', '4', 'Completada'],
    ['8', 'Análisis de resultados y registro de defectos', 'Estudiante 1', '5', 'Completada'],
    ['9', 'Implementación de las cuatro mejoras y reejecución de las pruebas fallidas', 'Ambos', '5', 'Completada'],
    ['10', 'Redacción del informe y preparación de la presentación', 'Ambos', '6', 'Completada']
  ], [6, 52, 14, 10, 12], { centrar: [0, 3, 4], estado: [4] }));
  el.push(leyenda('Tabla 7. Cronograma de actividades (Carta Gantt resumida). Fuente: elaboración propia.'));

  return el;
};

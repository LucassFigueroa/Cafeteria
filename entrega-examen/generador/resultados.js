// Informe 2: Resultados del plan de pruebas (registro de casos, ejecución, análisis estático/dinámico).
const L = require('./lib.js');
const { p, h2, h3, punto, leyenda, tabla } = L;
const { CASOS } = require('./datos.js');

module.exports = function resultados(R) {
  const el = [];
  el.push(h2('2.3 Informe 2: Resultados del plan de pruebas'));

  el.push(h3('2.3.1 Ejecución según el cronograma'));
  el.push(p('Los casos se ejecutaron en el orden del cronograma (tabla 7): primero las pruebas unitarias y de integración del frontend, luego las del backend, la suite de interfaz con Selenium desde Eclipse/Maven, el ciclo de aceptación, las herramientas de análisis y, por último, las pruebas manuales. La tabla 8 resume los resultados de la **ejecución inicial** (antes de corregir) y de la **ejecución final** (después de aplicar las cuatro mejoras).'));
  el.push(tabla(['Conjunto', 'Herramienta', 'Casos', 'Inicial', 'Final'], R.resumen, [30, 24, 9, 19, 18], { centrar: [2, 3, 4], estado: [3, 4] }));
  el.push(leyenda('Tabla 8. Resumen de ejecuciones. Fuente: elaboración propia a partir de los informes de cada herramienta.'));
  el.push(p(R.resumenTexto));

  el.push(h3('2.3.2 Registro de casos de prueba'));
  el.push(p('La tabla 9 es el registro de los casos diseñados específicamente para este plan. Cada fila indica el segmento, el tipo, el método, la herramienta, el requisito verificado y el resultado de la ejecución inicial y final. El resultado «Fallida» identifica los casos que motivaron el plan de mejora.'));
  const filas = CASOS.map(c => [c[0], c[1], c[2], c[5], c[6], R.estado(c[0], 'antes'), R.estado(c[0], 'despues')]);
  el.push(tabla(['Id', 'Seg.', 'Tipo', 'Descripción del caso', 'Req.', 'Inicial', 'Final'], filas, [8, 7, 10, 41, 11, 11, 12], { centrar: [0, 1, 4, 5, 6], estado: [5, 6], size: 15 }));
  el.push(leyenda('Tabla 9. Registro de casos de prueba (ejecución inicial y final). Fuente: elaboración propia.'));

  el.push(h3('2.3.3 Casos de interfaz y de aceptación'));
  el.push(p('La suite Selenium (JUnit 5 con patrón Page Object, proyecto Maven abierto en Eclipse) contiene 43 pruebas agrupadas en 21 clases, CP-01 a CP-21; las dos últimas incorporadas en esta versión son CP-19.4 y CP-19.5. Se ejecutó con `mvn test` en Chrome. El ciclo de aceptación con Selenium y Python contiene 21 casos de usuario (AUT-RU, AUT-RS, AUT-PN y AUT-UX) en los ambientes Alfa y Beta, con Chrome y Edge.'));
  el.push(tabla(['Grupo', 'Casos', 'Inicial (código previo)', 'Final'], R.interfaz, [34, 14, 28, 24], { centrar: [1], estado: [2, 3] }));
  el.push(leyenda('Tabla 10. Resultados de las pruebas de interfaz. Fuente: elaboración propia.'));
  el.push(p(R.interfazTexto));

  el.push(h3('2.3.4 Pruebas manuales exploratorias'));
  el.push(p('Las pruebas manuales se ejecutaron de forma interactiva en el navegador, sin scripts, sobre el ambiente Alfa con el backend activo. Cubren aspectos que un script no juzga bien: claridad del mensaje, recuperación ante fallas y ausencia de datos sensibles a simple vista.'));
  el.push(tabla(['Id', 'Procedimiento', 'Resultado esperado', 'Resultado obtenido', 'Estado'], R.manuales, [8, 30, 20, 30, 12], { centrar: [0, 4], estado: [4] }));
  el.push(leyenda('Tabla 11. Registro de pruebas manuales. Fuente: elaboración propia.'));

  el.push(h3('2.3.5 Análisis estático con SonarQube'));
  el.push(p(R.sonarTexto));
  el.push(tabla(['Métrica', 'Primera ejecución', 'Ejecución final', 'Criterio'], R.sonarTabla, [30, 24, 24, 22], { centrar: [1, 2, 3] }));
  el.push(leyenda('Tabla 12. Resultados de SonarQube antes y después de las correcciones. Fuente: SonarQube 26.9, proyecto coffeeflow.'));
  el.push(p(R.sonarAnalisis));

  el.push(h3('2.3.6 Seguridad: OWASP ZAP y npm audit'));
  el.push(p(R.zapTexto));
  el.push(tabla(['Alerta (OWASP ZAP)', 'Riesgo', 'Antes', 'Después', 'Tratamiento'], R.zapTabla, [30, 12, 9, 9, 40], { centrar: [1, 2, 3] }));
  el.push(leyenda('Tabla 13. Alertas de OWASP ZAP. Fuente: informes ZAP 2.17 del sitio (8080) y de la API (8081).'));
  el.push(tabla(['Severidad (npm audit)', 'Antes', 'Después', 'Dependencias de producción'], R.npmTabla, [32, 18, 18, 32], { centrar: [1, 2, 3] }));
  el.push(leyenda('Tabla 14. Vulnerabilidades de dependencias. Fuente: npm audit del 6 de diciembre de 2026.'));
  el.push(p(R.npmTexto));

  el.push(h3('2.3.7 Rendimiento: Apache JMeter'));
  el.push(p(R.jmeterTexto));
  el.push(tabla(['Escenario', 'Usuarios', 'Muestras', 'Errores', 'Media (ms)', 'P95 (ms)', 'Rendimiento'], R.jmeterTabla, [30, 10, 12, 10, 12, 12, 14], { centrar: [1, 2, 3, 4, 5, 6] }));
  el.push(leyenda('Tabla 15. Resultados de JMeter. Fuente: informes HTML y estadísticas de JMeter 5.6.3.'));
  el.push(p(R.jmeterAnalisis));

  el.push(h3('2.3.8 Registro de defectos'));
  el.push(tabla(['Id', 'Hallazgo', 'Severidad', 'Detectado por', 'Estado'], R.defectos, [8, 42, 10, 24, 16], { centrar: [0, 2], estado: [4] }));
  el.push(leyenda('Tabla 16. Registro de defectos. Fuente: elaboración propia.'));
  return el;
};

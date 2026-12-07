// Guion de defensa (uno por integrante), guía de uso de las herramientas y preguntas probables.
const fs = require('fs');
const L = require('./lib.js');
const { D, runs, tabla, FONT, Packer } = L;
const { Document, Paragraph, TextRun, AlignmentType, HeadingLevel, Footer, PageNumber, ShadingType, LevelFormat } = D;

const p = (t, o = {}) => new Paragraph({ children: runs(t, { size: 22, ...(o.run || {}) }), spacing: { line: 300, after: o.after ?? 110 }, alignment: AlignmentType.LEFT, keepNext: o.keepNext });
const h1 = (t, salto = true) => new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: salto, children: [new TextRun({ text: t, bold: true, font: FONT, size: 32, color: '13213F' })], spacing: { before: 120, after: 160 } });
const h2 = t => new Paragraph({ heading: HeadingLevel.HEADING_2, keepNext: true, children: [new TextRun({ text: t, bold: true, font: FONT, size: 26, color: '13213F' })], spacing: { before: 200, after: 90 } });
const h3 = t => new Paragraph({ heading: HeadingLevel.HEADING_3, keepNext: true, children: [new TextRun({ text: t, bold: true, font: FONT, size: 23, color: '7A4B00' })], spacing: { before: 150, after: 60 } });
const li = (t, n = 0) => new Paragraph({ numbering: { reference: 'v', level: n }, children: runs(t, { size: 22 }), spacing: { line: 290, after: 50 } });
const nota = t => new Paragraph({ children: runs(t, { size: 20 }), spacing: { line: 270, after: 90 }, shading: { type: ShadingType.CLEAR, fill: 'FFF4D6', color: 'auto' }, indent: { left: 120, right: 120 } });
const cmd = lineas => lineas.map(l => new Paragraph({ spacing: { line: 250, after: 0 }, shading: { type: ShadingType.CLEAR, fill: 'EFEFEF', color: 'auto' }, indent: { left: 120 }, children: [new TextRun({ text: l === '' ? ' ' : l, font: 'Consolas', size: 19 })] }));

// ------------------------------------------------------------------ guiones (1.ª persona, 14 diapositivas, ≈ 10 min)
function guion(nombre, otro, texto, extra) {
  const el = [h1(`Guion de ${nombre}`)];
  el.push(p(`Exposición individual de unos 10 minutos más 5 de preguntas. Las indicaciones **«Mostrar»** dicen qué tener abierto en pantalla. Lee el texto como guía y dilo con tus palabras: la docente evalúa que lo comprendas, no que lo recites. ${extra}`));
  el.push(nota('Tiempo orientativo por diapositiva entre paréntesis. Si vas atrasado, abrevia las diapositivas 2, 4 y 10; si vas adelantado, profundiza en la 6, la 7 y la 9, que son las que más pesan en la rúbrica.'));
  texto.forEach(([titulo, tiempo, mostrar, dice]) => {
    el.push(h3(`${titulo}  (${tiempo})`));
    if (mostrar) el.push(p(`**Mostrar:** ${mostrar}`, { after: 60 }));
    dice.forEach(d => el.push(p(d)));
  });
  return el;
}

const GUION_LUCAS = [
  ['1. Portada', '0:10', 'Diapositiva de título.', ['Buenos días, profesora. Me llamo Lucas Figueroa y voy a presentar la evaluación de calidad del sistema CoffeeFlow, una aplicación de gestión para cafeterías, junto con mi compañero Santiago Serrano.']],
  ['2. Del Parcial 1 al examen', '0:35', 'La tabla de hitos.', ['Este trabajo no parte de cero. El proyecto empezó el 22 de agosto. En el Parcial 1 armamos el plan de pruebas con 24 requisitos funcionales, 14 no funcionales y 20 casos. En el Parcial 2 automatizamos con Selenium y Vitest y aplicamos SonarQube, ZAP y JMeter: eran 104 pruebas. En el Parcial 3 hicimos la aceptación, encontramos 14 defectos y certificamos solo para un piloto, porque dos defectos de seguridad solo se arreglaban con un backend.', 'En esta evaluación construí ese backend, repetimos todas las herramientas y hoy tenemos 208 pruebas automatizadas y 25 defectos registrados, de los cuales 23 están corregidos.']],
  ['3. Plan de pruebas', '0:40', 'Diapositiva del plan: objetivo, criterios y cronograma.', ['El objetivo es verificar que el ingreso de productos y el ingreso de compra funcionan bien juntos, y que la autenticación los protege. Lo medimos con tres criterios: aceptación, que exige todos los casos críticos aprobados y cero defectos altos; rechazo, por ejemplo un caso crítico fallido o credenciales visibles; y finalización, cuando todos los casos están ejecutados y los fallidos reejecutados.', 'Ese criterio de aceptación se cumplió: 127 de 127 casos ejecutados. Quedan fuera del alcance Firefox y una prueba Beta con usuarios reales.']],
  ['4. Escenarios de prueba', '0:30', 'Tabla de escenarios.', ['Definimos 14 escenarios: 12 automatizados y 2 manuales. Automatizamos lo repetible y de alto riesgo, como las cantidades inválidas en una compra o el control de acceso. Dejamos manual lo que requiere juicio humano, como si un mensaje se entiende, o intervenir el entorno, como detener el servidor para ver cómo reacciona la pantalla.']],
  ['5. Herramientas y frameworks', '0:50', 'Tabla de herramientas.', ['Usé Eclipse con Maven porque el proyecto es reproducible: con un solo comando se compila, se prueba y se mide la cobertura. JUnit 5 con Mockito y MockMvc porque es el estándar de Spring Boot. SonarQube porque analiza el código sin ejecutarlo y unifica TypeScript, CSS y Java; ZAP, porque ataca la aplicación en ejecución y es gratuito y automatizable; Selenium, porque maneja el navegador desde JUnit; y JMeter, porque entrega un reporte de carga listo.', 'Si me preguntan por alternativas: IntelliJ o Gradle en lugar de Eclipse y Maven, Burp Suite en lugar de ZAP, k6 o Gatling en lugar de JMeter. Elegimos las que ya dominamos del curso y que son gratuitas.']],
  ['6. SonarQube', '0:45', 'Abre el dashboard en localhost:9000, proyecto coffeeflow: pestañas Overview, Issues y Measures.', ['Este es el análisis estático. La primera ejecución sobre el código nuevo falló el Quality Gate: tenía 7 incidencias nuevas y la cobertura del código nuevo era de 38,8 %, porque el backend todavía no medía cobertura. Corregí las incidencias, agregué JaCoCo y repetí hasta aprobar.', 'Hoy el Quality Gate está aprobado: 0 bugs, 0 vulnerabilidades, 0 hotspots, 0 code smells, deuda técnica de 0 minutos, cobertura de 93 por ciento y duplicación de 0. La complejidad ciclomática es 320 en 196 funciones, o sea 1,6 por función, lo que significa código simple de mantener y de probar.']],
  ['7. OWASP ZAP', '0:45', 'Abre el informe ZAP_DESPUES.html o el programa con el árbol de sitios y la pestaña Alerts.', ['ZAP funciona en cinco pasos: se define el contexto con las URL en el alcance, el sitio en el puerto 8080 y la API en el 8081; el spider tradicional y el AJAX descubren las rutas de la aplicación; el escaneo pasivo revisa cabeceras sin atacar; el escaneo activo simula ataques en el entorno de pruebas; y se genera el informe con riesgo y confianza.', 'En el Parcial 2 había tres alertas: no existía la política CSP, faltaba protección contra clickjacking y faltaba nosniff. Las corregí con encabezados HTTP. Hoy hay cero alertas altas y dos medias que dejamos documentadas: Angular inserta estilos en línea y las fuentes de Google no admiten integridad. Son riesgo aceptado para el piloto.']],
  ['8. Defectos y vulnerabilidades', '1:05', 'Tabla de defectos y las dos imágenes de evidencia.', ['Aquí vemos defectos de calidad de SonarQube y de seguridad de ZAP con su impacto y su corrección. Por ejemplo, la regla S2119 en JwtServicio, línea 42, detectaba que se creaba un generador aleatorio cada vez; lo reemplacé por una instancia única. La regla S7924 marcaba un contraste insuficiente en el menú y lo resolví con un fondo sólido.', 'Del lado de ZAP, el sitio no tenía CSP ni protección contra clickjacking, y la política que agregué dejó ver dos debilidades medias que no se pueden eliminar sin un servidor con nonce. Los numeramos DEF-22 y DEF-25 para mantener la continuidad con los defectos de los parciales anteriores.']],
  ['9. Pruebas funcionales automatizadas', '1:15', 'Eclipse con el proyecto coffe: Package Explorer, pom.xml y una ejecución de JUnit en verde.', ['Esta es la estructura del proyecto Maven: en src/main/java el código, dividido en paquetes por módulo, y en src/test/java las pruebas. El pom.xml declara los starters de Spring, jjwt, H2 y JaCoCo. Ejecuto el ciclo con mvn test y obtengo 35 pruebas aprobadas y 93,8 por ciento de líneas cubiertas.', 'Cada prueba usa una técnica de diseño. EX-04, un precio de menos 500, es partición de equivalencia. EX-10, una cantidad de cero, es valor límite porque el mínimo es uno. EX-22, una compra con un ítem inválido, es tabla de decisión: si un ítem es inválido, se rechaza todo y no se descuenta nada. Las tres fallaban antes y pasaron a Prueba válida tras la corrección.']],
  ['10. Pruebas de interfaz', '0:30', 'Las dos capturas: prueba aprobada y fallida.', ['La suite Selenium tiene 43 casos y los 43 pasan; antes fallaban dos, CP-19.1 y CP-19.3. La captura de la derecha es la prueba fallida del código anterior: con un token falso el sistema dejaba ver el Dashboard. Hoy el acceso se deniega y vuelve al login.']],
  ['11. Carga, estrés y volumen', '1:00', 'Reporte de JMeter abierto (carpeta pruebas-carga) o el gráfico de la diapositiva.', ['Con JMeter medí carga de 50 usuarios, estrés de 500 sobre el sitio y de 200 sobre la API, y volumen con 200 productos y 500 ventas. En todos los casos hubo cero por ciento de errores. El sitio responde en promedio en 2 milisegundos y la API en 17; el inicio de sesión es lo más lento, con 62 milisegundos, porque BCrypt es costoso a propósito.', 'No encontré un punto de quiebre en lo ensayado. El criterio de aceptación era menos de 2 segundos en el percentil 95 y se cumple con mucho margen.']],
  ['12. Indicadores de gestión', '0:45', 'Tabla de indicadores.', ['El avance de ejecución es 100 por ciento. La tasa de aprobación inicial fue de 88,7 por ciento, bajo la meta, y eso activó el plan de mejora; la final es de 99,2 por ciento, con un caso condicionado porque Firefox no está instalado. La corrección de defectos acumulada del semestre es de 92 por ciento, 23 de 25. Con esto la decisión es liberar con condiciones.']],
  ['13. Plan de mejora', '0:45', 'Tabla de mejoras.', ['Elegí cuatro mejoras. Una: autenticación en servidor con token firmado y contraseñas con BCrypt, que cerró la sesión falsificable y las credenciales visibles. Dos: validar que la cantidad sea un entero mayor o igual a uno. Tres: validar los datos del producto en el servicio y no solo en el formulario. Cuatro: sacar los valores precargados y la caja de usuario demo del login, como pidió la retroalimentación. Las cuatro pasaron de Falla a Prueba válida. Las normas de referencia son ISO 25010, ISO 29119 y OWASP Top 10.']],
  ['14. Conclusión y preguntas', '0:15', 'Diapositiva final.', ['Mi conclusión: CoffeeFlow queda certificado con condiciones para un piloto supervisado, y aún no para producción pública, hasta validar en Firefox, hacer una prueba con usuarios reales, cambiar los secretos por unos propios de cada entorno y migrar el catálogo a la API. Quedo atento a sus preguntas.']]
];

const GUION_SANTIAGO = [
  ['1. Portada', '0:10', 'Diapositiva de título.', ['Buenos días, profesora. Soy Santiago Serrano y voy a presentar cómo probamos CoffeeFlow, un sistema de gestión para cafeterías, trabajo que hicimos en equipo con Lucas Figueroa.']],
  ['2. Del Parcial 1 al examen', '0:35', 'La tabla de hitos.', ['Quiero partir por la trayectoria, porque el examen se apoya en todo el semestre. Desde el 22 de agosto: el Parcial 1 fue el plan, con 24 requisitos funcionales, 14 no funcionales y 20 casos. En el Parcial 2 pasamos a pruebas automatizadas, 104 en total, y a las herramientas de análisis. En el Parcial 3 hicimos la aceptación con 21 casos y un cuestionario de usabilidad, con 14 defectos encontrados.', 'Hoy llegamos a 208 pruebas automatizadas y 25 defectos registrados, 23 corregidos.']],
  ['3. Plan de pruebas', '0:40', 'Diapositiva del plan.', ['Nuestro plan prueba la integración entre ingreso de productos e ingreso de compra y la autenticación. Definimos de antemano cuándo aceptar o rechazar: aceptar significa casos críticos aprobados, sin defectos altos abiertos; rechazar, un caso crítico fallido o credenciales visibles. Todo se ejecutó el 6 de diciembre y cumplimos los 127 casos planificados.']],
  ['4. Escenarios de prueba', '0:30', 'Tabla de escenarios.', ['Los escenarios son 14. Doce son automáticos porque son repetibles y de alto riesgo: producto con datos inválidos, compra con cantidad inválida, compra de un producto recién ingresado y autenticación. Dos son manuales: la claridad de los mensajes, que exige juicio humano, y el servidor detenido, que exige intervenir el entorno.']],
  ['5. Herramientas y frameworks', '0:50', 'Tabla de herramientas.', ['Para automatizar usamos Eclipse con Maven y JUnit 5, porque con un comando se ejecuta toda la suite. Selenium maneja el navegador con el patrón Page Object, que separa cómo se ve la pantalla de lo que la prueba verifica. Para el frontend usamos Vitest, y para lo demás SonarQube, ZAP y JMeter.', 'La razón de elegirlas es que son gratuitas, se integran entre sí y son las que vimos en el curso. Alternativas serían Cypress o Playwright en lugar de Selenium, y Gatling o k6 en lugar de JMeter.']],
  ['6. SonarQube', '0:45', 'Dashboard de SonarQube en localhost:9000.', ['SonarQube analiza el código sin ejecutarlo. Mide bugs, vulnerabilidades, hotspots, code smells, deuda técnica, cobertura y duplicación, y con eso decide el Quality Gate. Al principio el Quality Gate falló; después de corregir quedó aprobado, con cero en todas las categorías y 93 por ciento de cobertura.', 'La deuda técnica es el tiempo estimado para corregir los problemas de calidad interna: pasó de 51 minutos a cero. Y la complejidad ciclomática de 320 en 196 funciones indica código simple.']],
  ['7. OWASP ZAP', '0:45', 'Informe de ZAP o el programa.', ['ZAP prueba la aplicación mientras corre. Primero se define el alcance, luego los spiders descubren las rutas, el escaneo pasivo mira las cabeceras sin atacar y el activo simula ataques. Cada alerta tiene un riesgo y una confianza.', 'Antes teníamos tres alertas del sitio; ya no están. Quedan dos medias que no podemos eliminar sin cambiar el servidor: una política CSP que permite estilos en línea y fuentes externas sin integridad. Las dejamos declaradas como riesgo aceptado.']],
  ['8. Defectos y vulnerabilidades', '1:05', 'Tabla de defectos.', ['Registramos los defectos con su origen, severidad e impacto. La nomenclatura es acumulada: del DEF-01 al DEF-14 vienen de los parciales y del DEF-15 al DEF-25 son de esta evaluación. Los más graves fueron la sesión falsificable y las credenciales dentro del código publicado, y que la compra aceptaba cantidades negativas que aumentaban el stock.', 'Para Sonar mostramos la regla, el archivo y la línea; para ZAP, la alerta, la URL y el parámetro.']],
  ['9. Pruebas funcionales automatizadas', '1:15', 'Eclipse: proyecto coffe o pruebas-selenium, una ejecución en verde.', ['Cada prueba aplica una técnica de diseño. Con partición de equivalencia probé un precio negativo: pertenece a una clase inválida y debe rechazarse. Con valores límite probé una cantidad de cero, porque el mínimo es uno. Con tabla de decisión probé una compra con dos ítems de los cuales uno es inválido: la decisión correcta es rechazar todo y no descontar nada.', 'Estas pruebas fallaban antes, porque el servicio no validaba, y pasaron a Prueba válida cuando se corrigió. El proyecto Maven tiene src/main, src/test y un pom.xml con las dependencias; ejecutamos el ciclo con mvn test y tenemos 35 pruebas del backend aprobadas, más 109 en el frontend.']],
  ['10. Pruebas de interfaz', '0:30', 'Las dos capturas.', ['La suite de interfaz tiene 43 casos: 10 de productos, 7 de compra, 7 de consultas, 13 de acceso y 6 de robustez. Todos pasan. Muestro una prueba aprobada, una venta confirmada, y una fallida del código anterior, donde con un token falso se veía el Dashboard.']],
  ['11. Carga, estrés y volumen', '1:00', 'Reporte de JMeter o el gráfico.', ['Medimos tres cosas: carga con 50 usuarios, estrés con 500 en el sitio y 200 en la API, y volumen con 200 productos y 500 ventas. Cero por ciento de errores. El percentil 95, o sea el tiempo bajo el cual responde el 95 por ciento de las solicitudes, fue de 5 milisegundos en el sitio y 62 en la API, contra un umbral de 2 segundos.', 'El throughput, las solicitudes por segundo, llegó a 704 en el sitio sin degradarse.']],
  ['12. Indicadores de gestión', '0:45', 'Tabla de indicadores.', ['Avance de ejecución y cronograma al cien por ciento. La tasa de aprobación subió de 88,7 a 99,2 por ciento tras las correcciones. La corrección de defectos acumulada es de 92 por ciento: quedan una mejora parcial, las dependencias de desarrollo, y una alerta abierta como riesgo aceptado. Por eso recomendamos liberar con condiciones.']],
  ['13. Plan de mejora', '0:45', 'Tabla de mejoras y recuadros inferiores.', ['Las cuatro mejoras fueron: autenticación en servidor, cantidad entera mayor o igual a uno, validación de datos del producto y login sin credenciales precargadas. Cada una tiene su prueba que pasó de Falla a Prueba válida y su norma de referencia: OWASP A07 y A04, y la ISO 29119.', 'Lo que aprendimos: las reglas no deben vivir solo en el formulario, y la integración con un servidor real mostró errores que las pruebas unitarias no veían, como CORS. Por eso repetimos las herramientas después de cada cambio.']],
  ['14. Conclusión y preguntas', '0:15', 'Diapositiva final.', ['En resumen, el sistema queda certificado con condiciones para un piloto supervisado y no para producción pública. Faltan validar en Firefox, probar con usuarios reales, cambiar los secretos por los de cada entorno y mover el catálogo a la API. Gracias, quedo atento a sus preguntas.']]
];

// ------------------------------------------------------------------ guía de herramientas
function guia() {
  const el = [h1('Guía de uso de los programas')];
  el.push(p('Todo se ejecuta desde la carpeta del proyecto, `Documents\\Cafeteria`. Usa **PowerShell** (cada comando en su propia ventana, porque varios quedan corriendo). La clave del usuario `admin` es la que figura en `coffe\\src\\main\\resources\\application.properties`; la de SonarQube está en `ejecutar-sonarqube.ps1`.'));
  el.push(h2('0. Antes de exponer: lista de verificación (30 minutos antes)'));
  el.push(tabla(['Orden', 'Qué levantar', 'Comando (carpeta)', 'Cómo comprobar'], [
    ['1', 'Backend (API)', '`java -jar target\\coffe-0.0.1-SNAPSHOT.jar` (carpeta `coffe`)', 'http://localhost:8081/actuator/health responde UP'],
    ['2', 'Frontend', '`npx ng serve --port 4200` (carpeta `front`)', 'http://localhost:4200 muestra el login'],
    ['3', 'Sitio de producción (para ZAP y JMeter)', '`npx ng build` y luego `npx serve@14 -s dist/front/browser -l 8080` (carpeta `front`; responder «y» si pide instalar)', 'http://localhost:8080'],
    ['4', 'SonarQube', '`.\\ejecutar-sonarqube.ps1` (raíz; tarda 2 a 3 minutos)', 'http://localhost:9000, proyecto coffeeflow'],
    ['5', 'Eclipse', 'Abrir el espacio de trabajo con `coffe` y `pruebas-selenium` importados', 'Package Explorer muestra ambos proyectos sin cruces rojas']
  ], [8, 20, 44, 28], { centrar: [0] }));
  el.push(leyenda_('Tabla G1. Lista de verificación previa. Para pasos 1 y 2 basta con tenerlos listos si vas a mostrar la aplicación.'));
  el.push(nota('**Importante:** deja los reportes ya generados abiertos en pestañas (ZAP_DESPUES.html y el reporte de JMeter) por si algo falla en vivo: están en `entrega-examen\\evidencias` y `pruebas-carga\\resultados`. No lances ZAP activo ni JMeter completos durante la defensa: duran varios minutos.'));

  el.push(h2('1. Eclipse + Maven + JUnit (defensa de la automatización)'));
  el.push(p('**Requisito:** Eclipse IDE for Java Developers (trae Maven) y un JDK 21. Si Eclipse no detecta Java 21: `Window > Preferences > Java > Installed JREs > Add > Standard VM` y elige `herramientas\\jdk-21.0.12.1+1`.'));
  el.push(p('**Importar los proyectos:** `File > Import > Maven > Existing Maven Projects`, Browse a `Documents\\Cafeteria\\coffe` y luego a `Cafeteria\\pruebas-selenium`. Espera a que termine la barra de progreso (abajo a la derecha).'));
  el.push(p('**Qué mostrar de la estructura (Package Explorer):**', { after: 40 }));
  [
    '`src/main/java/com/cafeteria/coffe/` con los paquetes `seguridad`, `productos`, `ventas` y `comun`: el código de producción, un paquete por módulo.',
    '`src/test/java/...`: las pruebas. `VentaServiceTest` y `ProductoServiceTest` son unitarias con Mockito; `CompraProductoIntegracionTest` y `AutenticacionIntegracionTest` son de integración con MockMvc y base H2.',
    '`pom.xml`: las dependencias (starters de Spring Boot, jjwt, H2, starters de prueba) y el plugin JaCoCo para cobertura.',
    '`pruebas-selenium/src/test/java/.../pages`: Page Object (`LoginPage`, `ProductosPage`, `NuevaVentaPage`…) y `tests`: CP-01 a CP-21.'
  ].forEach(t => el.push(li(t)));
  el.push(p('**Ejecutar las pruebas del backend:** clic derecho en el proyecto `coffe` > `Run As > Maven test` (o `Run As > JUnit Test`). En la vista JUnit debe verse la barra verde con **35 pruebas**. El ciclo de Maven es: validar, compilar, probar (`test`), empaquetar (`package`).'));
  el.push(p('**Ver la cobertura:** tras `Maven test`, abre `coffe\\target\\site\\jacoco\\index.html` en el navegador (líneas cubiertas: 93,8 %).'));
  el.push(p('**Ejecutar Selenium (necesita el frontend en el 4200 y el backend en el 8081):** clic derecho en `pruebas-selenium` > `Run As > Maven build...`, en Goals escribe `test` y en Parameter name/value agrega `baseUrl` = `http://localhost:4200` (y `headless` = `false` para ver el navegador). Para una sola clase: abre `CP19SeguridadSesionTest` > clic derecho > `Run As > JUnit Test`. Resultado esperado: **43 pruebas, 0 fallas**.'));
  el.push(...cmd(['cd coffe', '.\\mvnw.cmd test            # alternativa por consola (35 pruebas)', 'cd ..\\pruebas-selenium', '..\\coffe\\mvnw.cmd -f pom.xml test -DbaseUrl=http://localhost:4200']));
  el.push(nota('Si Eclipse se queda sin responder al lanzar Selenium, cierra el navegador de prueba y ejecuta por consola con los comandos de arriba. Las pruebas del frontend se ejecutan con `cd front` y `npx ng test --no-watch --coverage` (109 pruebas).'));

  el.push(h2('2. SonarQube (análisis estático)'));
  el.push(p('**Abrir:** http://localhost:9000, usuario `admin` y la clave de `ejecutar-sonarqube.ps1`. Entra a **Projects > CoffeeFlow**. Si el servidor no está levantado, ejecuta `.\\ejecutar-sonarqube.ps1` en PowerShell y espera el mensaje «Listo».'));
  el.push(p('**Recorrido de 45 segundos:**', { after: 40 }));
  [
    '**Overview:** arriba el Quality Gate (debe decir __Passed__) y debajo bugs, vulnerabilidades, hotspots, code smells, cobertura y duplicación.',
    '**Measures:** pestaña para la deuda técnica, la complejidad ciclomática (320) y cognitiva (106) y la cobertura por archivo.',
    '**Issues:** lista de incidencias abiertas (hoy 0). Para mostrar ejemplos de defectos con regla, archivo y línea usa el filtro __Status: Fixed__ o la imagen de la diapositiva 8, generada con las 12 incidencias de la primera ejecución.',
    '**Activity:** historial de análisis; muestra que se repitió hasta aprobar.'
  ].forEach(t => el.push(li(t)));
  el.push(p('**Cómo explicar las métricas:** bug = error que puede fallar en ejecución; vulnerabilidad = debilidad explotable; security hotspot = código sensible que hay que revisar; code smell = mala práctica que dificulta mantener; deuda técnica = tiempo estimado para corregir los code smells; cobertura = porcentaje de líneas ejecutadas por las pruebas; Quality Gate = regla de aprobación sobre el código nuevo.'));

  el.push(h2('3. OWASP ZAP (análisis dinámico)'));
  el.push(p('**Abrir el programa:** doble clic en `herramientas\\ZAP_2.17.0\\zap.bat`. Al preguntar por la sesión elige «No, I do not want to persist this session». **Antes de escanear cambia el puerto del proxy:** `Tools > Options > Network > Local Servers/Proxies`, Port `8090` (por defecto usa el 8080 y choca con el sitio).'));
  el.push(p('**Demostración rápida (1 a 2 minutos):**', { after: 40 }));
  [
    'En la pestaña **Quick Start** pulsa **Automated Scan**. En __URL to attack__ escribe `http://localhost:8080`, activa __Use ajax spider__ y pulsa **Attack**.',
    'En el panel izquierdo **Sites** se ve el árbol de rutas que descubrió el spider; abajo, la pestaña **Alerts** lista las alertas con su riesgo (bandera de color) y confianza.',
    'Para mostrar el informe: `Report > Generate Report`, plantilla __Traditional HTML__. O abre el informe ya generado: `entrega-examen\\evidencias\\ZAP_DESPUES.html`.'
  ].forEach(t => el.push(li(t)));
  el.push(p('**Qué decir:** el __proxy y contexto__ define qué URL están en el alcance; el __spider__ descubre rutas; el __escaneo pasivo__ analiza las respuestas sin atacar; el __escaneo activo__ envía ataques de prueba (solo en entorno local); el **riesgo** es el daño potencial y la **confianza** es qué tan seguro está ZAP del hallazgo.'));
  el.push(...cmd(['.\\pruebas-seguridad\\ejecutar-zap.ps1      # escaneo completo automatizado (varios minutos; no hacerlo en vivo)', 'cd front; npm audit                     # dependencias: 11 vulnerabilidades, 0 en producción']));

  el.push(h2('4. Apache JMeter (rendimiento)'));
  el.push(p('**Abrir el programa:** `herramientas\\apache-jmeter-5.6.3\\bin\\jmeter.bat`. Carga el plan con `File > Open` y elige `pruebas-carga\\CoffeeFlow_carga_estres.jmx` (sitio) o `CoffeeFlow_api_carga.jmx` (API).'));
  el.push(p('**Qué mostrar del plan:**', { after: 40 }));
  [
    '**Thread Group:** número de usuarios virtuales, __ramp-up__ (segundos para llegar a todos los usuarios) y duración.',
    '**HTTP Request:** cada solicitud (por ejemplo `POST /api/auth/login`, `GET /api/productos`) y los **Assertions** que validan el código HTTP.',
    '**Timers:** el tiempo de «pensar» del usuario (1 a 3 segundos), que hace la carga realista.'
  ].forEach(t => el.push(li(t)));
  el.push(p('**No ejecutes la prueba completa en vivo.** Abre los reportes ya generados: `pruebas-carga\\resultados\\carga-50u\\reporte\\index.html` (y `estres-500u`) y `pruebas-carga\\resultados-api\\api-estres-200u\\reporte\\index.html`. En el dashboard mira **Statistics** (media, percentil 95, error %), **Response Times Over Time** y **Throughput**. Si te piden correrla: `.\\pruebas-carga\\ejecutar-jmeter.ps1 -Solo carga-50u` (2 minutos).'));
  el.push(p('**Cómo explicar los números:** __percentil 95__ = el 95 % de las solicitudes respondió en ese tiempo o menos; __throughput__ = solicitudes por segundo; __tasa de error__ = fallidas ÷ total × 100; __APDEX__ = índice de satisfacción (1,000 = todos dentro del umbral).'));

  el.push(h2('5. Ver la aplicación y el control de versiones'));
  el.push(p('Abre http://localhost:4200, ingresa como `admin`, y muestra: Productos (intenta guardar un duplicado y ve el mensaje), Nueva venta (agrega más unidades que el stock) y el cierre de sesión. Para los commits: `git log --oneline` en la raíz.'));

  el.push(h2('6. Si algo falla (plan B)'));
  el.push(tabla(['Falla', 'Qué hacer'], [
    ['El backend no arranca o el puerto 8081 está ocupado', 'Cierra la ventana anterior del backend y vuelve a ejecutar `java -jar target\\coffe-0.0.1-SNAPSHOT.jar`.'],
    ['SonarQube no responde', 'Muestra la figura de la diapositiva 6 y `resultados-sonar\\medidas.json`; cuenta los valores finales de memoria (0, 0, 0, 0, 93 %).'],
    ['ZAP o JMeter se demoran', 'Abre los informes HTML ya generados (ZAP_DESPUES.html y el reporte de JMeter).'],
    ['Eclipse no importa el proyecto', 'Ejecuta `.\\mvnw.cmd test` por consola y muestra la estructura de carpetas en el Explorador de archivos.'],
    ['La clave del login no entra', 'Revisa `coffeeflow.admin.password` en `application.properties` y reinicia el backend: la clave se sincroniza al arrancar.']
  ], [34, 66]));
  el.push(leyenda_('Tabla G2. Plan B.'));
  return el;
}
function leyenda_(t) { return new Paragraph({ children: runs(t, { size: 18, italics: true }), spacing: { line: 240, before: 40, after: 140 } }); }

// ------------------------------------------------------------------ preguntas probables
const QA = [
  ['¿Qué diferencia hay entre una prueba unitaria y una de integración en su proyecto?', 'La unitaria prueba una clase aislada con sus dependencias simuladas con Mockito: por ejemplo `VentaService` con un repositorio falso. La de integración une los módulos reales: crea un producto por la API de productos y lo vende por la API de compra sobre una base H2, y verifica que el stock baje.'],
  ['¿Por qué automatizaron algunos casos y otros no?', 'Automatizamos lo repetible, determinista y de alto riesgo, porque protege contra regresiones y se puede medir. Dejamos manual lo que requiere juicio humano (si un mensaje es claro) o tocar el entorno (detener el servidor).'],
  ['¿Qué técnicas de diseño de casos usaron?', 'Partición de equivalencia (precio negativo como clase inválida), valores límite (cantidad 0 frente al mínimo 1) y tabla de decisión (compra con un ítem inválido: rechazar todo y no descontar nada).'],
  ['Expliquen la estructura de su proyecto Maven.', 'Cada proyecto tiene `pom.xml` con dependencias y plugins, `src/main/java` con el código y `src/test/java` con las pruebas. El ciclo de vida es validar, compilar, probar, empaquetar; `mvn test` ejecuta las pruebas y JaCoCo genera la cobertura.'],
  ['¿Qué mide SonarQube y qué decisión tomaron con él?', 'Bugs, vulnerabilidades, hotspots, code smells, deuda técnica, cobertura y duplicación. La primera ejecución falló el Quality Gate; corregimos 12 incidencias, medimos el backend con JaCoCo y repetimos hasta aprobar.'],
  ['¿Qué es la complejidad ciclomática y cuánto tiene el proyecto?', 'Es el número de caminos independientes de una función; más caminos, más difícil de probar. El proyecto suma 320 en 196 funciones (1,6 por función) y la cognitiva es 106.'],
  ['¿Qué es la deuda técnica?', 'El tiempo estimado para corregir los problemas de calidad interna. Pasó de 51 minutos a 0.'],
  ['¿Qué diferencia hay entre vulnerabilidad y security hotspot?', 'Una vulnerabilidad es una debilidad explotable confirmada; un hotspot es código sensible que requiere revisión humana para decidir si es seguro. Tenemos cero de ambos.'],
  ['¿Cómo funciona ZAP y qué es riesgo versus confianza?', 'Define el contexto, descubre rutas con spiders, analiza pasivamente y ataca activamente en entorno de pruebas. El riesgo es el daño potencial (alto, medio, bajo) y la confianza, la seguridad de ZAP sobre el hallazgo.'],
  ['¿Por qué ZAP marca CSP «unsafe-inline» y qué es SRI?', 'Angular inserta estilos de componente en línea, y bloquearlos requeriría un servidor que entregue un nonce distinto por respuesta. SRI es un atributo `integrity` que verifica que un recurso externo, como las fuentes de Google, no fue alterado; esas hojas no admiten un valor estable.'],
  ['¿Qué es el percentil 95 y el throughput?', 'El percentil 95 es el tiempo bajo el cual responde el 95 % de las solicitudes (5 ms en el sitio, 62 ms en la API). El throughput son las solicitudes por segundo (704 en el estrés del sitio).'],
  ['¿Por qué JMeter y no otra herramienta?', 'Es gratuita, tiene interfaz gráfica para diseñar el plan, se ejecuta por consola y genera un reporte HTML; alternativas como k6 o Gatling exigen escribir scripts.'],
  ['¿Qué es el patrón Page Object?', 'Una clase por pantalla que encapsula cómo se localizan y usan los elementos; las pruebas llaman a métodos como `iniciarSesion()` y no dependen de los selectores, así que si cambia la pantalla se corrige en un solo lugar.'],
  ['¿Cómo funciona la autenticación nueva y por qué es más segura?', 'El usuario envía sus datos a la API, que compara con un hash BCrypt y devuelve un token JWT firmado de 8 horas. El guard del frontend consulta al servidor en cada ruta protegida. Ya no hay credenciales en el JavaScript ni una bandera editable, y hay bloqueo tras cinco intentos fallidos.'],
  ['¿Cuál fue el defecto más grave y cómo lo corrigieron?', 'La sesión falsificable y las credenciales visibles en el cliente (DEF-05 y DEF-06), abiertos desde el Parcial 3. Se corrigieron con el backend y las pruebas CP-19.1, CP-19.3 y AUT-RS-02 pasaron a Prueba válida. En lo funcional, que una cantidad negativa aumentaba el stock (DEF-15).'],
  ['¿Por qué certifican solo con condiciones?', 'Porque todos los criterios del plan se cumplen, pero faltan validar Firefox, hacer una prueba con usuarios reales, cambiar los secretos por los de cada entorno y migrar el catálogo a la API. Por eso recomendamos un piloto supervisado.'],
  ['¿Por qué la clave del administrador está en application.properties?', 'Es un valor por defecto para el piloto. Se puede sobrescribir con las variables de entorno `COFFEEFLOW_ADMIN_PASSWORD` y `COFFEEFLOW_JWT_SECRET`, y reemplazarlo es la condición C3 antes de abrirlo al público.'],
  ['La cobertura es 93 %: ¿qué falta?', 'Quedan 40 de 671 líneas sin cubrir, principalmente en el arranque de la aplicación (CoffeApplication), el manejo de errores y partes del servicio de tokens. Las reglas de negocio de productos y compra están cubiertas casi en su totalidad.'],
  ['¿Qué harían distinto?', 'Probaríamos las reglas de negocio en la capa de servicio desde el primer parcial y no solo en la interfaz, repetiríamos las herramientas de análisis después de cada cambio y haríamos la prueba con usuarios reales antes de la certificación.']
];

function preguntas() {
  const el = [h1('Preguntas probables y respuestas')];
  el.push(p('La docente hará dos preguntas. Estas son las más probables según la pauta (Eclipse y Maven, pruebas funcionales, SonarQube y ZAP). Respóndelas con tus palabras.'));
  QA.forEach(([q, a], i) => { el.push(h3(`${i + 1}. ${q}`)); el.push(p(a)); });
  return el;
}

function reparto() {
  const el = [h1('Si presentan en conjunto: reparto de diapositivas')];
  el.push(p('La pauta dice que la presentación es individual. Si la docente acepta una presentación compartida, este es un reparto equilibrado que respeta quién trabajó cada parte. Cada uno debe poder responder sobre todo.'));
  el.push(tabla(['Diapositivas', 'Expone', 'Motivo'], [
    ['1 a 4 (portada, trayectoria, plan y escenarios)', 'Santiago Serrano', 'Planificación y ejecución de casos'],
    ['5 (herramientas)', 'Ambos: cada uno explica las suyas', 'Todos deben justificar las herramientas'],
    ['6, 7 y 8 (SonarQube, ZAP y defectos)', 'Lucas Figueroa', 'Análisis estático y dinámico'],
    ['9 y 10 (pruebas automatizadas e interfaz)', 'Santiago Serrano', 'Automatización y ejecución'],
    ['11 (rendimiento)', 'Lucas Figueroa', 'JMeter'],
    ['12 y 13 (indicadores y plan de mejora)', 'Santiago Serrano y Lucas Figueroa', 'Indicadores: Santiago; mejoras: Lucas'],
    ['14 (conclusión)', 'Lucas Figueroa', 'Cierre y dictamen']
  ], [38, 30, 32]));
  el.push(leyenda_('Tabla R1. Reparto sugerido para una presentación compartida.'));
  return el;
}

const portada = [
  new Paragraph({ spacing: { before: 2400, after: 200 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Defensa de CoffeeFlow', bold: true, font: FONT, size: 56, color: '13213F' })] }),
  new Paragraph({ spacing: { after: 120 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Guiones, guía de las herramientas y preguntas probables', font: FONT, size: 30 })] }),
  new Paragraph({ spacing: { after: 80 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Evaluación Final Transversal · TCY0101 · 07-12-2026 · 10:41 · sala PN-632', font: FONT, size: 24 })] }),
  new Paragraph({ spacing: { before: 400, after: 80 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Contenido', bold: true, font: FONT, size: 26 })] }),
  ...['1. Guía de uso de los programas y lista de verificación previa', '2. Guion de Lucas Figueroa', '3. Guion de Santiago Serrano', '4. Preguntas probables y respuestas', '5. Reparto si presentan en conjunto'].map(t => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 40 }, children: [new TextRun({ text: t, font: FONT, size: 22 })] }))
];

const doc = new Document({
  creator: 'Equipo CoffeeFlow', title: 'Guion y guía de defensa - CoffeeFlow',
  styles: { default: { document: { run: { font: FONT, size: 22 } } } },
  numbering: { config: [{ reference: 'v', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 567, hanging: 283 } } } }] }] },
  sections: [{
    properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1134, bottom: 1134, left: 1247, right: 1247 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 18 })] })] }) },
    children: [...portada, ...guia(),
      ...guion('Lucas Figueroa', 'Santiago Serrano', GUION_LUCAS, 'Tu énfasis: backend, seguridad, SonarQube, ZAP y JMeter.'),
      ...guion('Santiago Serrano', 'Lucas Figueroa', GUION_SANTIAGO, 'Tu énfasis: diseño de casos, automatización, Selenium, Vitest y ejecución.'),
      ...preguntas(), ...reparto()]
  }]
});
Packer.toBuffer(doc).then(b => { fs.mkdirSync('../guion', { recursive: true }); fs.writeFileSync('../guion/Guion_y_Guia_Defensa_CoffeeFlow.docx', b); console.log('ok', b.length); });

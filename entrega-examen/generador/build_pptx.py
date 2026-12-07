# -*- coding: utf-8 -*-
"""Rellena la 'Plantilla ET TCY0101.pptx' con el contenido real de CoffeeFlow (una presentación por integrante)."""
import re, zipfile, pathlib, struct
from xml.sax.saxutils import escape

R = pathlib.Path(__file__).resolve().parents[2]
TPL = R / 'entrega-examen/plantillas/Plantilla ET TCY0101.pptx'
CAP = R / 'entrega-examen/evidencias/capturas'
OUT = R / 'entrega-examen/presentacion'; OUT.mkdir(exist_ok=True)

TEXTOS = {
 1: {1: 'CoffeeFlow', 5: 'Sección: TÉCNICAS DE CALIDAD DE SOFTWARE_001D_OLS · Docente: Alicia Elena Ramos de Peraza · Fecha: 07/12/2026'},
 2: {3: ' verificar la integración entre ingreso de productos e ingreso de compra y la autenticación que los protege · ',
     5: ' pruebas unitarias y de integración (front y API); amplía el plan del Parcial 1. Fuera: Firefox y Beta.',
     10: '100 % de casos críticos aprobados y 0 defectos altos', 11: 'Cumple',
     13: 'Un caso crítico fallido o credenciales visibles', 14: 'No se activó',
     16: 'Casos ejecutados y fallidos reejecutados', 17: 'Cumplida (127/127)',
     24: '06-12-2026', 25: '06-12-2026', 26: '06-12-2026', 27: '06-12-2026',
     29: 'Ambos', 30: 'S. Serrano', 31: 'Ambos', 32: 'S. Serrano'},
 3: {7: 'E-02', 8: 'Producto con datos inválidos', 9: 'Unitaria', 10: 'Automática', 11: 'Muchas entradas límite',
     12: 'E-04', 13: 'Compra con cantidad inválida', 14: 'Unitaria', 15: 'Automática', 16: 'Protege inventario y caja',
     17: 'E-05', 18: 'Compra de producto nuevo', 19: 'Integración', 20: 'Automática', 21: 'Valida el contrato entre módulos',
     22: 'E-10', 23: 'Autenticación y token falso', 24: 'Integración', 25: 'Automática', 26: 'Seguridad repetible',
     27: 'E-12', 28: 'Claridad de mensajes', 29: 'Interfaz', 30: 'Manual', 31: 'Requiere juicio humano',
     32: 'Total: 14 escenarios · 12 automatizados · 2 manuales · Manual solo si exige juicio humano o tocar el entorno'},
 4: {9: 'IDE con proyecto Maven: pom.xml y mvnw test', 10: 'Ejecuta las pruebas de forma reproducible', 11: 'IntelliJ o Gradle; Eclipse + Maven es el estándar del curso',
     14: '@Test, @DisplayName, aserciones, Mockito', 15: 'Unitarias e integración (MockMvc)', 16: 'TestNG; JUnit 5 es el estándar de Spring Boot',
     19: 'Bugs, vulnerabilidades, smells, deuda y Quality Gate', 20: 'Detecta defectos sin ejecutar el código', 21: 'SpotBugs o PMD; Sonar unifica TS, CSS y Java',
     24: 'Proxy, spider, escaneo pasivo y activo', 25: 'Halla fallas de configuración y seguridad', 26: 'Burp Suite; ZAP es gratis y automatizable',
     27: 'Selenium', 29: 'Controla Chrome y Edge (Page Object)', 30: 'Valida flujos de punta a punta', 31: 'Cypress o Playwright; Selenium integra con JUnit',
     32: 'JMeter', 34: 'Usuarios virtuales, rampa y reporte HTML', 35: 'Mide tiempos, errores y rendimiento', 36: 'k6 o Gatling; JMeter trae reporte listo'},
 5: {2: '@@IMG:Sonar_tarjeta_slide.png@@',
     7: 'Passed (OK)', 8: 'Aprobado tras corregir',
     10: '0', 11: 'Antes: 3', 13: '0', 14: 'Ninguna',
     16: '0', 17: 'Ninguno', 19: '0', 20: 'Antes: 9',
     22: '0 min', 23: 'Antes: 51 min', 25: '93,0 %', 26: '40 líneas sin cubrir',
     28: '0,0 %', 29: 'Sin duplicación', 31: '320 / 106', 32: 'Ciclomática / cognitiva'},
 6: {4: 'Proxy en 8090; alcance: sitio (8080) y API (8081)', 7: 'Spider clásico y AJAX (Chrome sin ventana): 27 URLs',
     10: 'Revisa cabeceras sin atacar: CSP unsafe-inline y falta de SRI', 13: 'Simuló ataques sobre sitio y API en entorno local',
     16: 'Riesgo y confianza: 0 altas, 2 medias, 2 informativas', 17: '@@IMG:ZAP_tabla_alertas.png@@'},
 7: {2: '@@IMG:Sonar_incidencias_1ra.png@@', 3: '@@IMG:ZAP_evidencia_alertas.png@@',
     10: 'DEF-23', 12: 'S2119: Random recreado', 13: 'Alta', 14: 'Token y rendimiento', 15: 'Instancia única',
     16: 'DEF-23', 18: 'S7924: contraste del menú', 19: 'Media', 20: 'Legibilidad', 21: 'Fondo sólido',
     22: 'DEF-22', 24: 'Sin CSP ni anti-clickjacking', 25: 'Media', 26: 'XSS y clickjacking', 27: 'Encabezados HTTP',
     28: 'DEF-25', 30: 'CSP unsafe-inline y SRI', 31: 'Media', 32: 'Debilita la CSP', 33: 'Riesgo aceptado'},
 8: {8: 'EX-04', 9: 'Producto: precio', 10: 'Partición equivalencia', 11: 'precio = −500', 12: 'Rechazo', 13: 'Falla → Pasa',
     14: 'EX-10', 15: 'Compra: cantidad', 16: 'Valores límite', 17: 'cantidad = 0', 18: 'Rechazo', 19: 'Falla → Pasa',
     20: 'EX-22', 21: 'Compra atómica', 22: 'Tabla de decisión', 23: '2 ítems, 1 inválido', 24: 'Rechazo total', 25: 'Falla → Pasa',
     26: '@@IMG:Eclipse_estructura_coffe.png@@', 27: '@@IMG:JUnit_codigo_PU-V4.png@@', 28: '@@IMG:Maven_resultado_backend.png@@'},
 9: {7: 'Ingreso de productos', 8: 'alta, validación, edición, filtro', 9: '10', 10: '10', 11: '0',
     12: 'Ingreso de compra', 13: 'carrito, totales y stock', 14: '7', 15: '7', 16: '0',
     17: 'Consultas y reportes', 18: 'dashboard y reporte por fechas', 19: '7', 20: '7', 21: '0',
     22: '@@IMG:UI_aprobada_CP14.png@@', 23: '@@IMG:UI_fallida_AUT-RS-02.png@@'},
 10: {8: '50 usuarios · 120 s', 9: '500 usuarios · 60 s', 10: '200 prod. · 500 ventas',
      13: '2,1 ms', 14: '2,8 ms', 15: '345 ms', 16: '≤ 1.000 ms', 18: '5 ms', 19: '6 ms', 20: '756 ms (máx.)', 21: '≤ 2.000 ms',
      23: '72,2 req/s', 24: '703,9 req/s', 25: 'No aplica', 26: '—', 28: '0 %', 29: '0 %', 30: '0 %', 31: '≤ 1 %',
      32: '@@IMG:Rendimiento_tiempos.png@@',
      33: 'Conclusión: sin errores ni quiebre hasta 500 usuarios (sitio) y 200 (API); cumple el criterio.'},
 11: {11: '100 %', 12: '100 %', 13: 'Cerrar ejecución', 17: '100 %', 18: '100 %', 19: 'Queda exponer',
      23: '≥ 95 %', 24: '88,7 → 99,2 %', 25: 'Corregir; cumple', 29: '100 %', 30: '92,0 %', 31: 'Pend. DEF-24 y 25',
      35: '100 %', 36: '100 %', 37: 'Define la docente',
      38: 'Decisión principal: según la aprobación final (99,2 %), liberar con condiciones (piloto supervisado).'},
 12: {7: '1. Autenticación en servidor', 8: 'DEF-05 y 06', 10: 'Prueba válida', 11: 'OWASP A07:2021',
      12: '2. Cantidad entera ≥ 1', 13: 'DEF-15', 15: 'Prueba válida', 16: 'OWASP A04:2021',
      17: '3. Validar datos de producto', 18: 'DEF-16', 20: 'Prueba válida', 21: 'ISO/IEC/IEEE 29119',
      22: '4. Login sin credenciales', 23: 'DEF-17', 25: 'Prueba válida', 26: 'OWASP A05 y A07',
      29: 'Las reglas no deben vivir solo en el formulario; la integración real mostró CORS y un error sin zone.js; repetir las herramientas tras cada cambio.',
      32: 'Prueba que falla primero, ID estable por caso, automatizar lo repetible, medir cobertura en todas las capas y rotular las líneas base.',
      35: 'ISO/IEC 25010 · ISO/IEC/IEEE 29119 · OWASP Top 10:2021 (A04, A05, A06, A07)'},
 13: {2: 'Certificado con condiciones para un piloto supervisado; aún no para producción pública.'},
}

NOTAS = {
 1: 'Preséntate y di en una frase qué es CoffeeFlow: gestión de una cafetería (productos, compras con descuento de stock, reportes y acceso con sesión). Menciona que el equipo probó el módulo de ingreso de productos y el de ingreso de compra. Deja abiertos Eclipse, SonarQube (localhost:9000), OWASP ZAP y la carpeta de reportes de JMeter.',
 2: 'Objetivo: verificar la integración de ambos módulos y la autenticación. Criterios: aceptación (todos los casos críticos, 0 defectos críticos o altos, Quality Gate, ZAP sin altas, 0 % de errores con 50 usuarios), rechazo y finalización. Cronograma: todo se ejecutó el 06-12-2026; el avance se monitoreó con el registro de casos y los indicadores.',
 3: 'Hay 14 escenarios: 12 automáticos y 2 manuales. Se automatiza lo repetible, determinista y de alto riesgo (cantidades inválidas, stock, autenticación); es manual lo que necesita juicio humano (claridad de mensajes) o intervenir el entorno (detener el servidor).',
 4: 'Para cada herramienta explica qué hace y por qué se eligió. Eclipse + Maven: proyecto reproducible con mvnw test. JUnit 5 con Mockito/MockMvc: estándar de Spring Boot. SonarQube: análisis estático unificado de TS, CSS y Java. ZAP: gratuito y automatizable con un plan YAML. Selenium: integra con JUnit y soporta Chrome y Edge. JMeter: reporte HTML listo.',
 5: 'Muestra el dashboard real de SonarQube (localhost:9000, proyecto coffeeflow). La primera ejecución falló el Quality Gate (7 incidencias nuevas y 38,8 % de cobertura nueva); se corrigieron y se midió el backend con JaCoCo. Final: Passed, 0 bugs, 0 vulnerabilidades, 0 hotspots, 0 smells, deuda 0, cobertura 93,0 %, duplicación 0 %, complejidad ciclomática 320 y cognitiva 106 en 196 funciones.',
 6: 'Flujo de ZAP: el plan define los contextos (sitio 8080 y API 8081) y el proxy en el 8090; el spider clásico y el AJAX descubren las rutas de la SPA; el escaneo pasivo revisa cabeceras sin atacar; el activo simula ataques en el entorno local; se genera el informe con riesgo y confianza. Resultado final: 0 altas, 2 medias (CSP unsafe-inline y SRI) y 2 informativas.',
 7: 'Defectos de calidad (SonarQube) y de seguridad (ZAP). Explica regla, archivo y línea, impacto y corrección. Ejemplo: S2119 en JwtServicio, línea 42 (Random recreado) se resolvió con una instancia estática. En ZAP se corrigieron CSP, anti-clickjacking y nosniff con encabezados; quedan dos medias como riesgo aceptado porque Angular inserta estilos en línea y las fuentes de Google no admiten integridad estable.',
 8: 'Cómo se construyó cada prueba y la técnica usada: partición de equivalencia (precio negativo), valores límite (cantidad 0) y tabla de decisión (compra atómica). Defiende la estructura del proyecto Maven (src/main, src/test, pom.xml con starters de Spring, jjwt, h2 y jacoco) y el ciclo mvnw test. Cierra con 35 pruebas aprobadas y 93,8 % de líneas cubiertas.',
 9: 'Suite Selenium con JUnit 5 y Page Object: 43 casos, 43 aprobados; inicialmente 2 fallaban (CP-19.1 y CP-19.3). La captura izquierda es una venta confirmada (prueba aprobada); la derecha, la prueba fallida del código previo: con un token falso el sistema dejaba ver el Dashboard.',
 10: 'Sitio: carga de 50 usuarios (media 2,1 ms, P95 5 ms, 72 req/s) y estrés de 500 (media 2,8 ms, 704 req/s), 0 % de errores. Volumen: 200 productos y 500 ventas, vistas entre 103 y 756 ms. API: 50 y 200 usuarios con P95 de 62 y 67 ms; el login es lo más lento por BCrypt. No hay punto de quiebre en lo ensayado.',
 11: 'Indicadores: avance 100 %, cronograma 100 %, aprobación inicial 88,7 % (102 de 115) y final 99,2 % (126 de 127; 1 condicionado por Firefox), corrección de defectos acumulada del semestre 92,0 % (23 de 25: DEF-24 parcial y DEF-25 abierto). Decisión: liberar con condiciones, es decir piloto supervisado.',
 12: 'Cuatro mejoras: 1) autenticación en servidor, 2) cantidad entera mayor o igual a 1, 3) validación de datos del producto, 4) login sin credenciales precargadas. Todas pasaron de Falla a Prueba válida. Normas: ISO/IEC 25010 (características de calidad), ISO/IEC/IEEE 29119 (proceso y técnicas de prueba) y OWASP Top 10:2021. Cita solo lo que puedas explicar.',
 13: 'Conclusión en una frase y abre las preguntas. Posibles preguntas: (1) Estructura del proyecto Maven y qué hace mvnw test. (2) Qué significa la cobertura y la deuda técnica de Sonar. (3) Por qué ZAP marca CSP unsafe-inline. (4) Qué diferencia hay entre prueba unitaria e integración en este caso. (5) Por qué se automatizó esa prueba y no otra. Ten abiertos Eclipse, SonarQube, ZAP y JMeter para demostrar.'
}

def png_size(p):
    b = pathlib.Path(p).read_bytes(); return struct.unpack('>II', b[16:24])

TIEMPOS = {2: 33, 3: 33, 4: 37, 5: 33, 6: 18, 7: 34, 8: 29, 9: 24, 10: 34, 11: 39, 12: 36, 13: 5}

NUEVA = {0: '', 1: 'Del Parcial 1 al examen', 2: 'Hito', 3: 'Entregable', 4: 'Fechas', 5: 'Pruebas', 6: 'Resultado clave',
         7: 'P1', 8: 'Plan de pruebas y requisitos', 9: '22-08 a 10-09', 10: '20 casos', 11: '24 RF y 14 RNF; matriz y cronograma',
         12: 'P2', 13: 'Automatización y herramientas', 14: '01-10 a 22-10', 15: '104 pruebas', 16: 'Selenium, Vitest, Sonar, ZAP y JMeter',
         17: 'P3', 18: 'Aceptación y certificación', 19: '18-11 a 26-11', 20: '21 casos AUT', 21: '14 defectos; piloto sí, producción no',
         22: 'EX', 23: 'Backend y plan de mejora', 24: '06-12', 25: '208 pruebas', 26: '25 defectos acumulados, 23 cerrados',
         27: 'Σ', 28: 'Balance del semestre', 29: '22-08 a 07-12', 30: '3,5 meses', 31: 'Quality Gate OK y piloto supervisado',
         32: 'De 104 a 208 pruebas automatizadas; 25 defectos registrados, 23 corregidos', 33: ''}
NOTA_NUEVA = 'Resume la trayectoria completa, no solo el examen. Parcial 1 (hasta el 10-09): plan de pruebas, 24 RF y 14 RNF, 20 casos, matriz y cronograma. Parcial 2 (1 al 22-10): suite Selenium en Eclipse/Maven (41 ejecuciones), 63 pruebas Vitest, SonarQube, ZAP y JMeter. Parcial 3 (18 al 26-11): 21 casos de aceptación en 4 ciclos, cuestionario UAT, 14 defectos y el dictamen de piloto supervisado. Examen (06-12): backend Spring Boot, pruebas de integración productos-compra, repetición de todas las herramientas y cuatro mejoras. Acumulado: 208 pruebas automatizadas y 25 defectos, 23 corregidos; el proyecto partió el 22-08.'

def procesar(nombre_est, nombre_otro, destino, conjunta=False):
    zin = zipfile.ZipFile(TPL); datos = {n: zin.read(n) for n in zin.namelist()}
    media = {}  # nombre archivo -> bytes
    for n in range(1, 14):
        ruta = f'ppt/slides/slide{n}.xml'; x = datos[ruta].decode('utf-8')
        mapa = dict(TEXTOS.get(n, {}))
        if n in TIEMPOS: mapa[0] = ''; mapa[TIEMPOS[n]] = ''
        if n == 1:
            mapa[3] = f'Estudiante: {nombre_est}'; mapa[4] = f'Integrante del equipo: {nombre_otro}'
            if conjunta:
                mapa[2] = ''; mapa[3] = 'Integrantes: Lucas Figueroa y Santiago Serrano'; mapa[4] = 'Equipo de 2 integrantes · exposición compartida'
        # reemplazo de textos por índice
        cont = [-1]
        def sub(m):
            cont[0] += 1; i = cont[0]
            return f'<a:t>{escape(mapa[i])}</a:t>' if i in mapa else m.group(0)
        x = re.sub(r'<a:t>([^<]*)</a:t>', sub, x)
        # imágenes
        rels_ruta = f'ppt/slides/_rels/slide{n}.xml.rels'; rels = datos[rels_ruta].decode('utf-8')
        ids = [int(v) for v in re.findall(r'<p:cNvPr id="(\d+)"', x)]; nuevo_id = max(ids) + 1
        for k, marca in enumerate(re.findall(r'@@IMG:([^@]+)@@', x)):
            m = re.search(r'<p:sp>(?:(?!</p:sp>).)*?@@IMG:' + re.escape(marca) + r'@@.*?</p:sp>', x, flags=re.S)
            g = re.search(r'<a:off x="(\d+)" y="(\d+)"/><a:ext cx="(\d+)" cy="(\d+)"', m.group(0))
            ox, oy, cx, cy = map(int, g.groups())
            w, h = png_size(CAP / marca); esc = min(cx / w, cy / h); pw, ph = int(w * esc), int(h * esc)
            px, py = ox + (cx - pw) // 2, oy + (cy - ph) // 2
            fn = f'imagen_s{n}_{k}.png'; media[fn] = (CAP / marca).read_bytes()
            rid = f'rIdImg{n}{k}'
            rels = rels.replace('</Relationships>', f'<Relationship Id="{rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/{fn}"/></Relationships>')
            pic = (f'<p:pic><p:nvPicPr><p:cNvPr id="{nuevo_id}" name="Evidencia {k+1}" descr="{escape(marca)}"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr>'
                   f'<p:blipFill><a:blip r:embed="{rid}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill>'
                   f'<p:spPr><a:xfrm><a:off x="{px}" y="{py}"/><a:ext cx="{pw}" cy="{ph}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:ln w="9525"><a:solidFill><a:srgbClr val="BFBFBF"/></a:solidFill></a:ln></p:spPr></p:pic>')
            nuevo_id += 1; x = x.replace(m.group(0), pic)
        datos[ruta] = x.encode('utf-8'); datos[rels_ruta] = rels.encode('utf-8')
        # notas del orador
        nm = re.search(r'notesSlides/(notesSlide\d+\.xml)', rels)
        if nm:
            rn = 'ppt/notesSlides/' + nm.group(1); nx = datos[rn].decode('utf-8'); primero = [True]
            def subn(m):
                if primero[0]: primero[0] = False; return f'<a:t>{escape(NOTAS[n])}</a:t>'
                return m.group(0)
            datos[rn] = re.sub(r'<a:t>([^<]*)</a:t>', subn, nx, count=0).encode('utf-8')
    # --- nueva diapositiva: trayectoria del semestre (clon de la 3, tabla de 5 filas)
    x = zin.read('ppt/slides/slide3.xml').decode('utf-8'); cont = [-1]
    def subn14(m):
        cont[0] += 1
        return f'<a:t>{escape(NUEVA[cont[0]])}</a:t>' if cont[0] in NUEVA else m.group(0)
    datos['ppt/slides/slide14.xml'] = re.sub(r'<a:t>([^<]*)</a:t>', subn14, x).encode('utf-8')
    datos['ppt/slides/_rels/slide14.xml.rels'] = zin.read('ppt/slides/_rels/slide3.xml.rels').decode('utf-8').replace('notesSlide3.xml', 'notesSlide14.xml').encode('utf-8')
    nx = zin.read('ppt/notesSlides/notesSlide3.xml').decode('utf-8'); primero = [True]
    def subnn(m):
        if primero[0]: primero[0] = False; return f'<a:t>{escape(NOTA_NUEVA)}</a:t>'
        return m.group(0)
    datos['ppt/notesSlides/notesSlide14.xml'] = re.sub(r'<a:t>([^<]*)</a:t>', subnn, nx).encode('utf-8')
    datos['ppt/notesSlides/_rels/notesSlide14.xml.rels'] = zin.read('ppt/notesSlides/_rels/notesSlide3.xml.rels')
    ct0 = datos['[Content_Types].xml'].decode('utf-8')
    ct0 = ct0.replace('</Types>', '<Override ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml" PartName="/ppt/slides/slide14.xml"/><Override ContentType="application/vnd.openxmlformats-officedocument.presentationml.notesSlide+xml" PartName="/ppt/notesSlides/notesSlide14.xml"/></Types>')
    datos['[Content_Types].xml'] = ct0.encode('utf-8')
    pr = datos['ppt/_rels/presentation.xml.rels'].decode('utf-8').replace('</Relationships>', '<Relationship Id="rId100" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide14.xml"/></Relationships>')
    datos['ppt/_rels/presentation.xml.rels'] = pr.encode('utf-8')
    px = datos['ppt/presentation.xml'].decode('utf-8').replace('<p:sldId id="257"', '<p:sldId id="269" r:id="rId100"/><p:sldId id="257"', 1)
    datos['ppt/presentation.xml'] = px.encode('utf-8')
    ct = datos['[Content_Types].xml'].decode('utf-8')
    if 'Extension="png"' not in ct:
        ct = ct.replace('<Default ', '<Default Extension="png" ContentType="image/png"/><Default ', 1)
    datos['[Content_Types].xml'] = ct.encode('utf-8')
    for fn, b in media.items(): datos['ppt/media/' + fn] = b
    with zipfile.ZipFile(destino, 'w', zipfile.ZIP_DEFLATED) as zo:
        # [Content_Types].xml primero
        zo.writestr('[Content_Types].xml', datos.pop('[Content_Types].xml'))
        for n, b in datos.items(): zo.writestr(n, b)

import sys
if '--solo-conjunta' not in sys.argv:
    try: procesar('Lucas Figueroa', 'Santiago Serrano', OUT / 'Presentacion_Lucas_Figueroa.pptx')
    except PermissionError: print('Lucas: archivo en uso, se omite')
if '--solo-conjunta' not in sys.argv:
    try: procesar('Santiago Serrano', 'Lucas Figueroa', OUT / 'Presentacion_Santiago_Serrano.pptx')
    except PermissionError: print('Santiago: archivo en uso, se omite')
procesar('', '', OUT / 'Presentacion_Conjunta_CoffeeFlow.pptx', conjunta=True)
print('ok')

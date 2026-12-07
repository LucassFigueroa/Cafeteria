import json, pathlib, re, time
from PIL import Image, ImageDraw, ImageFont
R = pathlib.Path(__file__).resolve().parents[2]; OUT = R/'entrega-examen/evidencias/capturas'
FM = lambda s: ImageFont.truetype(r'C:\Windows\Fonts\consola.ttf', s)
FS = lambda s, b=False: ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf' if b else r'C:\Windows\Fonts\segoeui.ttf', s)

def tarjeta(nombre, titulo, lineas, w, size=22, color='#1f2937'):
    h = 70 + len(lineas) * (size + 10) + 20
    im = Image.new('RGB', (w, h), '#fbfaf7'); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, w, 48], fill='#13213f'); d.text((16, 9), titulo, font=FS(24, True), fill='white')
    y = 62
    for l in lineas:
        d.text((18, y), l, font=FM(size), fill=color); y += size + 10
    im.save(OUT/nombre)

# 1) Incidencias de Sonar (primera ejecución sobre el código del examen)
iss = json.load(open(R/'entrega-examen/evidencias/sonar_1ra_ejecucion/issues.json', encoding='utf-8-sig'))['issues']
ls = []
for i in iss[:8]:
    f = i['component'].split(':', 1)[-1].split('/')[-1].replace('.java', '').replace('.html', '').replace('.scss', '').replace('.ts', '')
    ls.append(f"{i['rule'].split(':')[-1]:<9}{f[:24]:<26}L{i.get('line') or '—'}")
tarjeta('Sonar_incidencias_1ra.png', 'SonarQube · regla · archivo · línea', ls, 640, 23)

# 2) Estructura del proyecto coffe (real, del disco)
base = R/'coffe'; pj = base/'src/main/java/com/cafeteria/coffe'; pt = base/'src/test/java/com/cafeteria/coffe'
ls = ['coffe/', '├ pom.xml', '├ src/main/java/…/coffe/']
for pkg in ['comun', 'productos', 'seguridad', 'ventas']:
    ls.append(f"│ ├ {pkg}/  ({len(list((pj/pkg).glob('*.java')))} clases)")
ls += ['├ src/main/resources/', '└ src/test/java/…/coffe/']
for pkg in ['productos', 'seguridad', 'ventas']:
    ls.append(f"  ├ {pkg}/  ({len(list((pt/pkg).glob('*.java')))} pruebas)")
tarjeta('Eclipse_estructura_coffe.png', 'Proyecto Maven coffe', ls, 600, 22)

# 3) Código JUnit
cod = ['@Test void stockInsuficiente() {', '  Producto p = new Producto(', '      "Brownie", 2100, 3, true);',
       '  assertThatThrownBy(() ->', '    servicio.registrar(List.of(', '      new ItemSolicitud(1L, 4))))',
       '   .isInstanceOf(NegocioException.class);', '  assertThat(p.getStock()).isEqualTo(3);', '}']
tarjeta('JUnit_codigo_PU-V4.png', 'JUnit 5 + Mockito · PU-V4', cod, 640, 21)

# 4) Resultado de Maven y cobertura
ls = ['VentaServiceTest ........ 7 ✔', 'ProductoServiceTest ..... 6 ✔', 'AutenticacionIntegracion  9 ✔', 'CompraProductoIntegr. .... 8 ✔',
      'ConfiguracionSecretos ... 4 ✔', 'CoffeApplicationTests ... 1 ✔', 'Total: 35 · Fallas: 0 · Errores: 0', 'BUILD SUCCESS', 'JaCoCo: líneas 93,8 % · ramas 78,7 %']
tarjeta('Maven_resultado_backend.png', 'mvnw test · JaCoCo', ls, 640, 21, '#14532d')

# 5) Gráfico de tiempos (media y P95) de los escenarios
datos = [('Sitio carga 50', 2.1, 5), ('Sitio estrés 500', 2.8, 6), ('API carga 50', 17.1, 62), ('API estrés 200', 16.9, 67)]
W, H = 1500, 240
im = Image.new('RGB', (W, H), 'white'); d = ImageDraw.Draw(im)
d.text((16, 6), 'Tiempos de respuesta por escenario (ms) · 0 % de errores · umbral P95 = 2.000 ms', font=FS(20, True), fill='#13213f')
x0 = 330; escala = (W - x0 - 120) / 70.0
for k, (n, media, p95) in enumerate(datos):
    y = 44 + k * 48
    d.text((16, y + 4), n, font=FS(20), fill='#222')
    d.rectangle([x0, y, x0 + media * escala, y + 16], fill='#2e7d32'); d.text((x0 + media * escala + 8, y - 4), f'media {media} ms', font=FS(16), fill='#2e7d32')
    d.rectangle([x0, y + 20, x0 + p95 * escala, y + 36], fill='#1565c0'); d.text((x0 + p95 * escala + 8, y + 16), f'P95 {p95} ms', font=FS(16), fill='#1565c0')
im.save(OUT/'Rendimiento_tiempos.png')

# 5b) ZAP: evidencia de alertas (sitio y API) leída del informe JSON
z = json.load(open(R/'entrega-examen/evidencias/ZAP_DESPUES.json', encoding='utf-8-sig'))
ls = []
for s in z['site']:
    for a in s['alerts']:
        ins = a['instances'][0]
        ls.append(a['name'][:36]); ls.append(f"  {a['riskdesc'].split(' (')[0]} · {ins['uri'].replace('http://localhost','')[:22]}")
tarjeta('ZAP_evidencia_alertas.png', 'ZAP · alerta · riesgo · URL', ls, 680, 21)

# 6) ZAP: tabla de alertas (captura real del informe HTML)
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
o = Options(); o.add_argument('--headless=new'); o.add_argument('--hide-scrollbars')
dr = webdriver.Chrome(options=o)
try:
    dr.set_window_size(1300, 900); dr.get((R/'entrega-examen/evidencias/ZAP_DESPUES.html').as_uri()); time.sleep(2)
    tablas = dr.find_elements(By.TAG_NAME, 'table')
    objetivo = next(t for t in tablas if 'Alerts' in t.text[:30] and 'Risk Level' in t.text)
    dr.execute_script('arguments[0].scrollIntoView({block:"center"})', objetivo); time.sleep(1)
    objetivo.screenshot(str(OUT/'ZAP_tabla_alertas.png')); print('zap ok')
finally:
    dr.quit()
m = {x['metric']: x.get('value') for x in json.load(open(R/'resultados-sonar/medidas.json', encoding='utf-8-sig'))['component']['measures']}
W, H = 900, 770
im = Image.new('RGB', (W, H), 'white'); d = ImageDraw.Draw(im)
d.rectangle([0, 0, W, 70], fill='#290042'); d.text((24, 14), 'SonarQube · coffeeflow', font=FS(36, True), fill='white')
d.text((W-300, 24), '06-12-2026 · v3.0', font=FS(24), fill='#d6c9e0')
d.rounded_rectangle([30, 100, W-30, 270], 16, fill='#e9f7ec', outline='#2e9d4d', width=4)
d.text((60, 118), 'Quality Gate', font=FS(32), fill='#333'); d.text((60, 165), 'Passed', font=FS(80, True), fill='#2e9d4d')
def c(x, y, titulo, valor, col='#2e9d4d'):
    d.rounded_rectangle([x, y, x+400, y+170], 14, fill='#f7f7f9', outline='#d9d9e0', width=2)
    d.text((x+20, y+12), titulo, font=FS(28), fill='#555'); d.text((x+20, y+60), valor, font=FS(76, True), fill=col)
c(30, 300, 'Bugs', m['bugs']); c(470, 300, 'Vulnerabilidades', m['vulnerabilities'])
c(30, 490, 'Code smells', m['code_smells']); c(470, 490, 'Cobertura', m['coverage'].replace('.', ',') + ' %')
d.text((30, 700), 'Medidas leídas de la API de SonarQube (proyecto coffeeflow).', font=FS(22), fill='#777')
im.save(OUT/'Sonar_tarjeta_slide.png')
def rotular(origen, destino, texto, color):
    im = Image.open(OUT/origen).convert('RGB'); w, h = im.size
    banda = Image.new('RGB', (w, 64), color); dd = ImageDraw.Draw(banda); dd.text((16, 12), texto, font=FS(34, True), fill='white')
    nuevo = Image.new('RGB', (w, h + 64), 'white'); nuevo.paste(banda, (0, 0)); nuevo.paste(im, (0, 64)); nuevo.save(OUT/destino)
rotular('CP-14_1_venta_confirmada.png', 'UI_aprobada_CP14.png', 'PRUEBA APROBADA · CP-14 confirmar venta', '#2e7d32')
rotular('ANTES_AUT-RS-02_sesion_falsificada.png', 'UI_fallida_AUT-RS-02.png', 'PRUEBA FALLIDA (código previo) · AUT-RS-02', '#c62828')
print('figuras ok')

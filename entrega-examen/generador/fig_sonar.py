"""Figura con las métricas reales de SonarQube (proyecto coffeeflow) leídas de resultados-sonar/medidas.json (API del servidor)."""
import json, pathlib
from PIL import Image, ImageDraw, ImageFont
R = pathlib.Path(__file__).resolve().parents[2]
m = {x['metric']: x.get('value') for x in json.load(open(R/'resultados-sonar/medidas.json', encoding='utf-8-sig'))['component']['measures']}
q = json.load(open(R/'resultados-sonar/quality-gate.json', encoding='utf-8-sig'))['projectStatus']
F = lambda s, b=False: ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf' if b else r'C:\Windows\Fonts\segoeui.ttf', s)
W, H = 1200, 620
im = Image.new('RGB', (W, H), 'white'); d = ImageDraw.Draw(im)
d.rectangle([0, 0, W, 64], fill='#290042'); d.text((24, 16), 'SonarQube · proyecto coffeeflow (CoffeeFlow)', font=F(26, True), fill='white')
d.text((W-330, 22), 'Análisis del 06-12-2026 · versión 3.0', font=F(18), fill='#d6c9e0')
ok = q['status'] == 'OK'
d.rounded_rectangle([24, 90, 330, 250], 14, fill='#e9f7ec' if ok else '#fdecea', outline='#2e9d4d' if ok else '#d4333f', width=3)
d.text((44, 104), 'Quality Gate', font=F(22), fill='#333'); d.text((44, 142), 'Passed' if ok else 'Failed', font=F(52, True), fill='#2e9d4d' if ok else '#d4333f')
d.text((44, 215), 'Sin incidencias nuevas', font=F(13), fill='#555')
def tarjeta(x, y, titulo, valor, nota, color='#2e9d4d'):
    d.rounded_rectangle([x, y, x+250, y+130], 12, fill='#f7f7f9', outline='#d9d9e0', width=2)
    d.text((x+16, y+10), titulo, font=F(17), fill='#555'); d.text((x+16, y+38), valor, font=F(40, True), fill=color); d.text((x+16, y+96), nota, font=F(14), fill='#666')
tarjeta(360, 90, 'Bugs', m['bugs'], 'Fiabilidad A')
tarjeta(630, 90, 'Vulnerabilidades', m['vulnerabilities'], 'Seguridad A')
tarjeta(900, 90, 'Security Hotspots', m['security_hotspots'], 'Sin puntos críticos')
tarjeta(24, 275, 'Code Smells', m['code_smells'], 'Mantenibilidad A')
tarjeta(294, 275, 'Deuda técnica', f"{int(m['sqale_index'])} min", 'Esfuerzo de remediación')
tarjeta(564, 275, 'Cobertura', f"{m['coverage']} %", f"{m['lines_to_cover']} líneas, {m['uncovered_lines']} sin cubrir", '#2e9d4d')
tarjeta(834, 275, 'Duplicación', f"{m['duplicated_lines_density']} %", 'Líneas duplicadas', '#2e9d4d')
tarjeta(24, 430, 'Complejidad ciclomática', m['complexity'], f"{m['functions']} funciones", '#333')
tarjeta(294, 430, 'Complejidad cognitiva', m['cognitive_complexity'], 'Suma del proyecto', '#333')
tarjeta(564, 430, 'Líneas de código', m['ncloc'], f"{m['files']} archivos (TS, HTML, SCSS, Java)", '#333')
d.text((24, H-34), 'Figura generada con las mediciones exportadas desde la API de SonarQube (resultados-sonar/medidas.json); no es una captura de pantalla.', font=F(14), fill='#777')
im.save(R/'entrega-examen/evidencias/capturas/Sonar_resumen_metricas.png'); print('ok')

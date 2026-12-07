"""Captura (headless Chrome) los informes HTML reales de ZAP y JMeter para incluirlos en el informe y la presentación."""
import pathlib, sys
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
R = pathlib.Path(__file__).resolve().parents[2]
OUT = R / 'entrega-examen' / 'evidencias' / 'capturas'
destinos = {
    'ZAP_resumen_alertas.png': (R / 'entrega-examen/evidencias/ZAP_DESPUES.html', 1200, 900),
    'JMeter_sitio_carga50.png': (R / 'pruebas-carga/resultados/carga-50u/reporte/index.html', 1300, 1000),
    'JMeter_sitio_estres500.png': (R / 'pruebas-carga/resultados/estres-500u/reporte/index.html', 1300, 1000),
    'JMeter_api_estres200.png': (R / 'pruebas-carga/resultados-api/api-estres-200u/reporte/index.html', 1300, 1000),
}
o = Options(); o.add_argument('--headless=new'); o.add_argument('--hide-scrollbars'); o.add_argument('--allow-file-access-from-files')
d = webdriver.Chrome(options=o)
try:
    for nombre, (ruta, w, h) in destinos.items():
        d.set_window_size(w, h); d.get(ruta.as_uri()); d.implicitly_wait(2)
        import time; time.sleep(2.5)
        d.save_screenshot(str(OUT / nombre)); print('ok', nombre)
finally:
    d.quit()

package cl.duoc.coffeeflow.tests;

import static org.junit.jupiter.api.Assertions.assertAll;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Duration;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.TimeoutException;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

import cl.duoc.coffeeflow.base.BaseTest;

/**
 * CP-19 - CU-16 Endurecimiento de la sesion (RNF-05, RNF-06).
 *
 * HISTORIAL: en el Parcial 3 la sesion era solo el flag coffeeflow_logged='true' y las credenciales
 * estaban en el JavaScript del cliente (DEF-05, DEF-06): CP-19.1 y CP-19.3 FALLABAN. Tras el plan de
 * mejora del examen la autenticacion es verificable en el servidor (JWT firmado, hash BCrypt) y
 * estas pruebas deben resultar "Prueba valida". Requieren el backend en http://localhost:8081.
 */
@DisplayName("CP-19 Seguridad de la sesion")
class CP19SeguridadSesionTest extends BaseTest {

    @Test
    @DisplayName("CP-19.1 Manipular coffeeflow_logged='true' sin login no debe dar acceso al Dashboard")
    void flagManipuladoNoDaAcceso() {
        ejecutarScript("localStorage.setItem('coffeeflow_logged', 'true');");
        driver.get(baseUrl + "/dashboard");

        boolean bloqueado;
        try {
            new WebDriverWait(driver, Duration.ofSeconds(4)).until(ExpectedConditions.urlContains("/login"));
            bloqueado = true;
        } catch (TimeoutException e) {
            bloqueado = false;
        }
        capturarEvidencia("CP-19_1_flag_manipulado");
        assertTrue(bloqueado, "Con solo escribir coffeeflow_logged='true' en localStorage se accedio a "
                + driver.getCurrentUrl() + " (sesion no verificable)");
    }

    @Test
    @DisplayName("CP-19.4 Un token falsificado en sessionStorage tampoco da acceso al Dashboard")
    void tokenFalsificadoNoDaAcceso() {
        ejecutarScript("sessionStorage.setItem('coffeeflow_token', 'aaa.bbb.ccc');");
        driver.get(baseUrl + "/dashboard");

        boolean bloqueado;
        try {
            new WebDriverWait(driver, Duration.ofSeconds(6)).until(ExpectedConditions.urlContains("/login"));
            bloqueado = true;
        } catch (TimeoutException e) {
            bloqueado = false;
        }
        capturarEvidencia("CP-19_4_token_falsificado");
        assertTrue(bloqueado, "Un token no firmado por el servidor permitio abrir " + driver.getCurrentUrl());
    }

    @Test
    @DisplayName("CP-19.5 El formulario de ingreso no trae usuario ni contrasena precargados ni la caja demo")
    void formularioSinCredencialesPrecargadas() {
        String usuario = wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("usuario"))).getAttribute("value");
        String password = driver.findElement(By.id("password")).getAttribute("value");
        boolean cajaDemo = !driver.findElements(By.cssSelector(".demo")).isEmpty()
                || driver.getPageSource().contains("admin / 1234");

        capturarEvidencia("CP-19_5_login_sin_precarga");
        assertAll("Login sin credenciales visibles",
                () -> assertEquals("", usuario == null ? "" : usuario),
                () -> assertEquals("", password == null ? "" : password),
                () -> assertFalse(cajaDemo, "No debe mostrarse la caja 'Usuario demo' con admin / 1234"));
    }

    @Test
    @DisplayName("CP-19.2 El campo contrasena oculta el texto ingresado (type=password)")
    void campoContrasenaOculto() {
        String tipo = wait.until(ExpectedConditions.visibilityOfElementLocated(By.id("password")))
                .getAttribute("type");

        capturarEvidencia("CP-19_2_campo_password");
        assertEquals("password", tipo);
    }

    @Test
    @DisplayName("CP-19.3 Las credenciales no deben estar embebidas en el JavaScript publico")
    void credencialesNoEmbebidasEnElCliente() {
        Object resultado = ((org.openqa.selenium.JavascriptExecutor) driver).executeAsyncScript(
                "const listo = arguments[arguments.length - 1];"
                        // scripts iniciales + chunks cargados de forma diferida (lazy loading)
                        + "const urls = [...new Set([...document.scripts].map(s => s.src).filter(Boolean)"
                        + "  .concat(performance.getEntriesByType('resource').map(e => e.name)"
                        + "  .filter(n => /\\.m?js(\\?|$)/.test(n))))];"
                        + "Promise.all(urls.map(u => fetch(u).then(r => r.text())))"
                        + "  .then(textos => listo(textos.some(t => /usuario\\s*===\\s*['\"]admin['\"]/.test(t)"
                        + "      && /password\\s*===\\s*['\"]1234['\"]/.test(t))))"
                        + "  .catch(e => listo('error: ' + e));");
        boolean expuestas = Boolean.TRUE.equals(resultado);
        capturarEvidencia("CP-19_3_credenciales_cliente");
        assertFalse(expuestas, "El codigo descargado por el navegador contiene la comparacion "
                + "usuario === 'admin' && password === '1234' (resultado: " + resultado + ")");
    }
}

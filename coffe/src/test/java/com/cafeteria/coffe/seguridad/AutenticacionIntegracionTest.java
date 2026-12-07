package com.cafeteria.coffe.seguridad;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Date;

import javax.crypto.SecretKey;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

/** Integración de autenticación: cierra DEF-05 (sesión falsificable) y DEF-06 (credenciales en el cliente). */
@SpringBootTest
@AutoConfigureMockMvc
class AutenticacionIntegracionTest {

    @Autowired
    MockMvc mvc;

    @Autowired
    UsuarioRepository usuarios;

    private String login(String usuario, String password) throws Exception {
        return mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"usuario\":\"" + usuario + "\",\"password\":\"" + password + "\"}"))
                .andReturn().getResponse().getContentAsString();
    }

    @Test
    @DisplayName("PI-A1 login válido entrega un token y GET /api/auth/sesion lo acepta")
    void loginValido() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"usuario\":\"admin\",\"password\":\"1234\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.usuario").value("admin"));

        String cuerpo = login("admin", "1234");
        String token = cuerpo.replaceAll(".*\"token\":\"([^\"]+)\".*", "$1");
        mvc.perform(get("/api/auth/sesion").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk()).andExpect(jsonPath("$.usuario").value("admin"));
    }

    @Test
    @DisplayName("PI-A2 contraseña incorrecta responde 401 con mensaje genérico")
    void passwordIncorrecta() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"usuario\":\"admin\",\"password\":\"mala\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.mensaje").value("Usuario o contraseña incorrectos."));
    }

    @Test
    @DisplayName("PI-A3 usuario inexistente responde igual que contraseña mala (no filtra qué falló)")
    void usuarioInexistente() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"usuario\":\"fantasma\",\"password\":\"1234\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.mensaje").value("Usuario o contraseña incorrectos."));
    }

    @Test
    @DisplayName("PI-A4 sin token la API responde 401 (equivale a la bandera coffeeflow_logged falsificada)")
    void sinToken() throws Exception {
        mvc.perform(get("/api/auth/sesion")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/productos")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/ventas")).andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("PI-A5 un token firmado con otra clave o vencido es rechazado")
    void tokenFalsificadoOVencido() throws Exception {
        SecretKey otra = Keys.hmacShaKeyFor("otra-clave-distinta-de-mas-de-32-caracteres!!".getBytes());
        String falso = Jwts.builder().subject("admin").claim("rol", "ADMIN")
                .expiration(new Date(System.currentTimeMillis() + 60_000)).signWith(otra).compact();
        mvc.perform(get("/api/productos").header("Authorization", "Bearer " + falso))
                .andExpect(status().isUnauthorized());

        SecretKey propia = Keys.hmacShaKeyFor(java.security.MessageDigest.getInstance("SHA-256")
                .digest("clave-solo-para-pruebas-automatizadas-0123456789".getBytes()));
        String vencido = Jwts.builder().subject("admin").claim("rol", "ADMIN")
                .expiration(new Date(System.currentTimeMillis() - 1000)).signWith(propia).compact();
        mvc.perform(get("/api/productos").header("Authorization", "Bearer " + vencido))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("PI-A6 la contraseña se guarda como hash BCrypt, nunca en claro")
    void passwordHasheada() {
        Usuario admin = usuarios.findByNombreUsuario("admin").orElseThrow();
        assertThat(admin.getHashPassword()).startsWith("$2").doesNotContain("1234");
    }

    @Test
    @DisplayName("PI-A7 tras 5 intentos fallidos el usuario queda bloqueado (429)")
    void bloqueoPorFuerzaBruta() throws Exception {
        for (int i = 0; i < 5; i++) {
            mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                    .content("{\"usuario\":\"victima\",\"password\":\"x" + i + "\"}")).andExpect(status().isUnauthorized());
        }
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"usuario\":\"victima\",\"password\":\"otra\"}")).andExpect(status().isTooManyRequests());
    }

    @Test
    @DisplayName("PI-A8 los encabezados de seguridad básicos están presentes")
    void encabezados() throws Exception {
        mvc.perform(get("/api/productos"))
                .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.header()
                        .string("X-Content-Type-Options", "nosniff"))
                .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.header()
                        .string("X-Frame-Options", "DENY"));
    }

    @Test
    @DisplayName("PI-A9 CORS permite solo el origen del front y rechaza orígenes ajenos")
    void cors() throws Exception {
        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options("/api/auth/login")
                .header("Origin", "http://localhost:4200").header("Access-Control-Request-Method", "POST")
                .header("Access-Control-Request-Headers", "content-type"))
                .andExpect(status().isOk())
                .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.header()
                        .string("Access-Control-Allow-Origin", "http://localhost:4200"));
        for (String origen : new String[] { "http://127.0.0.1:4200", "http://192.168.1.86:4200" }) {
            mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options("/api/auth/login")
                    .header("Origin", origen).header("Access-Control-Request-Method", "POST"))
                    .andExpect(status().isOk())
                    .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.header()
                            .string("Access-Control-Allow-Origin", origen));
        }
        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options("/api/auth/login")
                .header("Origin", "http://sitio-malicioso.example").header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("PI-A10 la API se puede abrir desde un navegador: inicio y estado públicos, datos protegidos")
    void navegador() throws Exception {
        mvc.perform(get("/").header("Accept", "text/html")).andExpect(status().isOk());
        mvc.perform(get("/api/estado").header("Accept", "text/html")).andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("UP"));
        mvc.perform(get("/api/productos").header("Accept", "text/html")).andExpect(status().isUnauthorized());
    }
}

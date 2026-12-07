package com.cafeteria.coffe.seguridad;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.Optional;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

/**
 * Emite y valida tokens JWT firmados con HMAC-SHA256.
 * La clave viene de la variable de entorno COFFEEFLOW_JWT_SECRET; si no existe se genera una
 * aleatoria al iniciar (los tokens dejan de ser válidos al reiniciar). Nunca se guarda en el repositorio.
 */
@Service
public class JwtServicio {

    private static final SecureRandom ALEATORIO = new SecureRandom();

    private final SecretKey clave;
    private final Duration duracion;

    public JwtServicio(
            @Value("${coffeeflow.jwt.secret:}") String secreto,
            @Value("${coffeeflow.jwt.horas:8}") long horas) {
        this.clave = Keys.hmacShaKeyFor(resolverSecreto(secreto));
        this.duracion = Duration.ofHours(horas);
    }

    /** HS256 exige 256 bits: cualquier secreto configurado se reduce a 32 bytes con SHA-256. */
    private static byte[] resolverSecreto(String secreto) {
        if (secreto != null && !secreto.isBlank()) {
            try {
                return MessageDigest.getInstance("SHA-256").digest(secreto.getBytes(StandardCharsets.UTF_8));
            } catch (NoSuchAlgorithmException e) {
                throw new IllegalStateException("SHA-256 no disponible", e);
            }
        }
        byte[] aleatorio = new byte[48];
        ALEATORIO.nextBytes(aleatorio);
        return aleatorio;
    }

    /** La API de jjwt exige java.util.Date para iat y exp; la hora se calcula con java.time (Instant) y solo se convierte al final. */
    @SuppressWarnings("java:S2143")
    public String emitir(String usuario, String rol) {
        Instant ahora = Instant.now();
        return Jwts.builder()
                .subject(usuario)
                .claim("rol", rol)
                .issuedAt(Date.from(ahora))
                .expiration(Date.from(ahora.plus(duracion)))
                .signWith(clave)
                .compact();
    }

    public long segundosDeVigencia() {
        return duracion.toSeconds();
    }

    /** Devuelve los datos del token o vacío si está alterado, mal firmado o vencido. */
    public Optional<Claims> validar(String token) {
        try {
            return Optional.of(Jwts.parser().verifyWith(clave).build().parseSignedClaims(token).getPayload());
        } catch (JwtException | IllegalArgumentException e) {
            return Optional.empty();
        }
    }
}

package com.cafeteria.coffe.seguridad;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.stereotype.Component;

/** Bloquea temporalmente un usuario tras varios intentos fallidos (mitiga fuerza bruta). */
@Component
public class LimitadorIntentos {

    static final int MAXIMO = 5;
    static final Duration VENTANA = Duration.ofMinutes(1);

    private record Registro(int fallos, Instant desde) {
    }

    private final Map<String, Registro> registros = new ConcurrentHashMap<>();

    public boolean bloqueado(String usuario) {
        Registro r = registros.get(usuario);
        if (r == null) {
            return false;
        }
        if (Instant.now().isAfter(r.desde().plus(VENTANA))) {
            registros.remove(usuario);
            return false;
        }
        return r.fallos() >= MAXIMO;
    }

    public void falla(String usuario) {
        registros.merge(usuario, new Registro(1, Instant.now()),
                (actual, nuevo) -> new Registro(actual.fallos() + 1, actual.desde()));
    }

    public void exito(String usuario) {
        registros.remove(usuario);
    }
}

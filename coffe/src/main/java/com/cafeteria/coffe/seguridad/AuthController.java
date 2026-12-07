package com.cafeteria.coffe.seguridad;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    public record LoginRequest(@NotBlank @Size(max = 50) String usuario, @NotBlank @Size(max = 100) String password) {
    }

    public record LoginRespuesta(String token, String usuario, String rol, long expiraEnSegundos) {
    }

    private final UsuarioRepository usuarios;
    private final PasswordEncoder codificador;
    private final JwtServicio jwt;
    private final LimitadorIntentos limitador;

    public AuthController(UsuarioRepository usuarios, PasswordEncoder codificador, JwtServicio jwt,
            LimitadorIntentos limitador) {
        this.usuarios = usuarios;
        this.codificador = codificador;
        this.jwt = jwt;
        this.limitador = limitador;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest solicitud) {
        String nombre = solicitud.usuario().trim();
        if (limitador.bloqueado(nombre)) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("mensaje", "Demasiados intentos fallidos. Espera un minuto e inténtalo nuevamente."));
        }
        var encontrado = usuarios.findByNombreUsuario(nombre)
                .filter(u -> codificador.matches(solicitud.password(), u.getHashPassword()));
        if (encontrado.isEmpty()) {
            limitador.falla(nombre);
            // mismo mensaje exista o no el usuario: no se filtra qué dato falló
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("mensaje", "Usuario o contraseña incorrectos."));
        }
        limitador.exito(nombre);
        Usuario u = encontrado.get();
        return ResponseEntity.ok(new LoginRespuesta(jwt.emitir(u.getNombreUsuario(), u.getRol()),
                u.getNombreUsuario(), u.getRol(), jwt.segundosDeVigencia()));
    }

    /** Verifica en el servidor que el token siga vigente. El front lo usa en el guard de rutas. */
    @GetMapping("/sesion")
    public Map<String, String> sesion(Authentication autenticacion) {
        if (autenticacion == null || autenticacion instanceof AnonymousAuthenticationToken) {
            throw new org.springframework.security.access.AccessDeniedException("Sin sesión");
        }
        return Map.of("usuario", String.valueOf(autenticacion.getPrincipal()));
    }
}

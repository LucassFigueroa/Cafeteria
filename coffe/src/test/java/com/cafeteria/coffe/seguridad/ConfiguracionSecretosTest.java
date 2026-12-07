package com.cafeteria.coffe.seguridad;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

/** Pruebas unitarias de la gestión de secretos: clave de firma de cualquier largo y rotación de la clave del admin. */
class ConfiguracionSecretosTest {

    @Test
    @DisplayName("PU-S1 un secreto corto igualmente emite tokens que el mismo servicio valida")
    void secretoCortoFunciona() {
        JwtServicio jwt = new JwtServicio("clave-corta", 1);
        String token = jwt.emitir("admin", "ADMIN");
        assertThat(jwt.validar(token)).isPresent();
        assertThat(jwt.validar(token).orElseThrow().getSubject()).isEqualTo("admin");
    }

    @Test
    @DisplayName("PU-S2 dos secretos distintos no validan tokens del otro")
    void secretosDistintos() {
        String token = new JwtServicio("secreto-uno", 1).emitir("admin", "ADMIN");
        assertThat(new JwtServicio("secreto-dos", 1).validar(token)).isEmpty();
    }

    @Test
    @DisplayName("PU-S3 si la clave configurada cambia, el admin existente se actualiza")
    void rotaClaveDelAdmin() {
        BCryptPasswordEncoder codificador = new BCryptPasswordEncoder();
        UsuarioRepository repo = mock(UsuarioRepository.class);
        Usuario admin = new Usuario("admin", codificador.encode("clave-antigua"), "ADMIN");
        when(repo.findByNombreUsuario("admin")).thenReturn(Optional.of(admin));

        new InicializadorUsuarios(repo, codificador, "clave-nueva").run();

        verify(repo).save(admin);
        assertThat(codificador.matches("clave-nueva", admin.getHashPassword())).isTrue();
    }

    @Test
    @DisplayName("PU-S4 si la clave no cambió, el admin no se toca")
    void noTocaSiNoCambia() {
        BCryptPasswordEncoder codificador = new BCryptPasswordEncoder();
        UsuarioRepository repo = mock(UsuarioRepository.class);
        Usuario admin = new Usuario("admin", codificador.encode("igual"), "ADMIN");
        when(repo.findByNombreUsuario("admin")).thenReturn(Optional.of(admin));

        new InicializadorUsuarios(repo, codificador, "igual").run();

        verify(repo, never()).save(any());
    }
}

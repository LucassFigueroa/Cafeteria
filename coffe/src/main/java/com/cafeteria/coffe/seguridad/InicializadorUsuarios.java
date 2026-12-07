package com.cafeteria.coffe.seguridad;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/** Crea el administrador si no existe y mantiene su contraseña sincronizada con COFFEEFLOW_ADMIN_PASSWORD. */
@Component
public class InicializadorUsuarios implements CommandLineRunner {

    private final UsuarioRepository usuarios;
    private final PasswordEncoder codificador;
    private final String passwordInicial;

    public InicializadorUsuarios(UsuarioRepository usuarios, PasswordEncoder codificador,
            @Value("${coffeeflow.admin.password:lucas2005jwt}") String passwordInicial) {
        this.usuarios = usuarios;
        this.codificador = codificador;
        this.passwordInicial = passwordInicial;
    }

    @Override
    public void run(String... args) {
        var existente = usuarios.findByNombreUsuario("admin");
        if (existente.isEmpty()) {
            usuarios.save(new Usuario("admin", codificador.encode(passwordInicial), "ADMIN"));
        } else if (!codificador.matches(passwordInicial, existente.get().getHashPassword())) {
            // permite rotar la clave cambiando COFFEEFLOW_ADMIN_PASSWORD sin borrar la base de datos
            Usuario admin = existente.get();
            admin.cambiarHash(codificador.encode(passwordInicial));
            usuarios.save(admin);
        }
    }
}

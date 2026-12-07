package com.cafeteria.coffe.seguridad;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/** Crea el administrador inicial si no existe. La contraseña inicial se puede cambiar con COFFEEFLOW_ADMIN_PASSWORD. */
@Component
public class InicializadorUsuarios implements CommandLineRunner {

    private final UsuarioRepository usuarios;
    private final PasswordEncoder codificador;
    private final String passwordInicial;

    public InicializadorUsuarios(UsuarioRepository usuarios, PasswordEncoder codificador,
            @Value("${coffeeflow.admin.password:1234}") String passwordInicial) {
        this.usuarios = usuarios;
        this.codificador = codificador;
        this.passwordInicial = passwordInicial;
    }

    @Override
    public void run(String... args) {
        if (usuarios.findByNombreUsuario("admin").isEmpty()) {
            usuarios.save(new Usuario("admin", codificador.encode(passwordInicial), "ADMIN"));
        }
    }
}

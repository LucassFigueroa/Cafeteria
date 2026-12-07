package com.cafeteria.coffe.seguridad;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** Usuario del sistema. La contraseña se guarda solo como hash BCrypt (nunca en claro). */
@Entity
@Table(name = "usuarios")
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String nombreUsuario;

    @Column(nullable = false, length = 100)
    private String hashPassword;

    @Column(nullable = false, length = 30)
    private String rol;

    protected Usuario() {
    }

    public Usuario(String nombreUsuario, String hashPassword, String rol) {
        this.nombreUsuario = nombreUsuario;
        this.hashPassword = hashPassword;
        this.rol = rol;
    }

    public Long getId() {
        return id;
    }

    public String getNombreUsuario() {
        return nombreUsuario;
    }

    public String getHashPassword() {
        return hashPassword;
    }

    public void cambiarHash(String nuevoHash) {
        this.hashPassword = nuevoHash;
    }

    public String getRol() {
        return rol;
    }
}

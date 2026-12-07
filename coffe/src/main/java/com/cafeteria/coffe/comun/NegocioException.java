package com.cafeteria.coffe.comun;

/** Regla de negocio incumplida (se responde como 400 / 404 / 409 según el caso). */
public class NegocioException extends RuntimeException {

    public enum Tipo { INVALIDO, NO_ENCONTRADO, CONFLICTO }

    private final Tipo tipo;

    public NegocioException(Tipo tipo, String mensaje) {
        super(mensaje);
        this.tipo = tipo;
    }

    public Tipo getTipo() {
        return tipo;
    }
}

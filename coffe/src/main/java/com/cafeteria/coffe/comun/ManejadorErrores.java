package com.cafeteria.coffe.comun;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ManejadorErrores {

    private static final String CLAVE_MENSAJE = "mensaje";

    @ExceptionHandler(NegocioException.class)
    ResponseEntity<Map<String, String>> negocio(NegocioException e) {
        HttpStatus estado = switch (e.getTipo()) {
            case INVALIDO -> HttpStatus.BAD_REQUEST;
            case NO_ENCONTRADO -> HttpStatus.NOT_FOUND;
            case CONFLICTO -> HttpStatus.CONFLICT;
        };
        return ResponseEntity.status(estado).body(Map.of(CLAVE_MENSAJE, e.getMessage()));
    }

    @ExceptionHandler({ MethodArgumentNotValidException.class, HttpMessageNotReadableException.class })
    ResponseEntity<Map<String, String>> invalido(Exception e) {
        return ResponseEntity.badRequest().body(Map.of(CLAVE_MENSAJE, "Los datos enviados no son válidos."));
    }

    @ExceptionHandler(AccessDeniedException.class)
    ResponseEntity<Map<String, String>> denegado(AccessDeniedException e) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of(CLAVE_MENSAJE, "Sesión no válida."));
    }
}

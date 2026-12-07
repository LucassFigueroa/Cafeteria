package com.cafeteria.coffe.comun;

import java.time.OffsetDateTime;
import java.util.Map;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** Estado público de la API. Responde JSON aunque el navegador pida text/html. */
@RestController
public class EstadoController {

    @GetMapping("/api/estado")
    public ResponseEntity<Map<String, String>> estado() {
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_JSON)
                .body(Map.of("servicio", "CoffeeFlow API", "estado", "UP", "hora", OffsetDateTime.now().toString()));
    }
}

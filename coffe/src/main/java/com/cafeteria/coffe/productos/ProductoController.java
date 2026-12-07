package com.cafeteria.coffe.productos;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@RestController
@RequestMapping("/api/productos")
public class ProductoController {

    public record ProductoRequest(
            @NotBlank @Size(max = 60) String nombre,
            @NotBlank @Size(max = 40) String categoria,
            @NotNull Integer precio,
            @NotNull Integer stock,
            boolean activo) {
    }

    public record ProductoRespuesta(Long id, String nombre, String categoria, int precio, int stock, boolean activo) {
        static ProductoRespuesta de(Producto p) {
            return new ProductoRespuesta(p.getId(), p.getNombre(), p.getCategoria(), p.getPrecio(), p.getStock(),
                    p.isActivo());
        }
    }

    private final ProductoService servicio;

    public ProductoController(ProductoService servicio) {
        this.servicio = servicio;
    }

    @GetMapping
    public List<ProductoRespuesta> listar() {
        return servicio.listar().stream().map(ProductoRespuesta::de).toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProductoRespuesta crear(@Valid @RequestBody ProductoRequest r) {
        return ProductoRespuesta.de(servicio.crear(r.nombre(), r.categoria(), r.precio(), r.stock(), r.activo()));
    }

    @PutMapping("/{id}")
    public ProductoRespuesta actualizar(@PathVariable Long id, @Valid @RequestBody ProductoRequest r) {
        return ProductoRespuesta.de(
                servicio.actualizar(id, r.nombre(), r.categoria(), r.precio(), r.stock(), r.activo()));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        servicio.eliminar(id);
    }
}

package com.cafeteria.coffe.ventas;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.cafeteria.coffe.comun.NegocioException;
import com.cafeteria.coffe.comun.NegocioException.Tipo;
import com.cafeteria.coffe.ventas.VentaService.ItemSolicitud;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

@RestController
@RequestMapping("/api/ventas")
public class VentaController {

    public record ItemRequest(@NotNull Long productoId, @NotNull Number cantidad) {
    }

    public record VentaRequest(@NotEmpty List<@Valid ItemRequest> items) {
    }

    public record ItemRespuesta(Long productoId, String nombre, int cantidad, int precioUnitario, long subtotal) {
    }

    public record VentaRespuesta(Long id, LocalDateTime fecha, long total, List<ItemRespuesta> items) {
        static VentaRespuesta de(Venta v) {
            return new VentaRespuesta(v.getId(), v.getFecha(), v.getTotal(), v.getItems().stream()
                    .map(i -> new ItemRespuesta(i.getProductoId(), i.getNombre(), i.getCantidad(),
                            i.getPrecioUnitario(), i.getSubtotal()))
                    .toList());
        }
    }

    private final VentaService servicio;

    public VentaController(VentaService servicio) {
        this.servicio = servicio;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public VentaRespuesta registrar(@Valid @RequestBody VentaRequest solicitud) {
        List<ItemSolicitud> items = solicitud.items().stream()
                .map(i -> new ItemSolicitud(i.productoId(), entero(i.cantidad()))).toList();
        return VentaRespuesta.de(servicio.registrar(items));
    }

    /** La cantidad debe ser un entero: 1.5 se rechaza en lugar de truncarse a 1 en silencio. */
    private static int entero(Number cantidad) {
        double valor = cantidad.doubleValue();
        if (valor != Math.rint(valor) || Math.abs(valor) > Integer.MAX_VALUE) {
            throw new NegocioException(Tipo.INVALIDO, "La cantidad debe ser un número entero.");
        }
        return (int) valor;
    }

    @GetMapping
    public List<VentaRespuesta> listar() {
        return servicio.listar().stream().map(VentaRespuesta::de).toList();
    }
}

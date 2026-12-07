package com.cafeteria.coffe.ventas;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cafeteria.coffe.comun.NegocioException;
import com.cafeteria.coffe.comun.NegocioException.Tipo;
import com.cafeteria.coffe.productos.Producto;
import com.cafeteria.coffe.productos.ProductoRepository;

/** Módulo de ingreso de compra: valida contra el catálogo y descuenta el stock en una sola transacción. */
@Service
public class VentaService {

    public record ItemSolicitud(Long productoId, int cantidad) {
    }

    public static final int CANTIDAD_MAXIMA = 1000;

    private static final ZoneId ZONA = ZoneId.of("America/Santiago");

    private final ProductoRepository productos;
    private final VentaRepository ventas;

    public VentaService(ProductoRepository productos, VentaRepository ventas) {
        this.productos = productos;
        this.ventas = ventas;
    }

    @Transactional
    public Venta registrar(List<ItemSolicitud> items) {
        if (items == null || items.isEmpty()) {
            throw new NegocioException(Tipo.INVALIDO, "No existen productos en la venta.");
        }
        Map<Long, Integer> solicitado = new LinkedHashMap<>();
        for (ItemSolicitud item : items) {
            if (item.productoId() == null || item.cantidad() < 1 || item.cantidad() > CANTIDAD_MAXIMA) {
                throw new NegocioException(Tipo.INVALIDO,
                        "La cantidad debe ser un número entero entre 1 y " + CANTIDAD_MAXIMA + ".");
            }
            solicitado.merge(item.productoId(), item.cantidad(), Integer::sum);
        }
        Venta venta = new Venta(LocalDateTime.now(ZONA));
        for (Map.Entry<Long, Integer> linea : solicitado.entrySet()) {
            Producto p = productos.findById(linea.getKey())
                    .orElseThrow(() -> new NegocioException(Tipo.NO_ENCONTRADO, "Uno de los productos ya no existe."));
            if (!p.isActivo()) {
                throw new NegocioException(Tipo.CONFLICTO, p.getNombre() + " está desactivado.");
            }
            if (p.getStock() < linea.getValue()) {
                throw new NegocioException(Tipo.CONFLICTO, "Stock insuficiente para " + p.getNombre() + ".");
            }
            p.descontar(linea.getValue());
            venta.agregar(new VentaItem(p.getId(), p.getNombre(), linea.getValue(), p.getPrecio()));
        }
        return ventas.save(venta);
    }

    @Transactional(readOnly = true)
    public List<Venta> listar() {
        return ventas.findAllByOrderByIdDesc();
    }
}

package com.cafeteria.coffe.ventas;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.cafeteria.coffe.comun.NegocioException;
import com.cafeteria.coffe.productos.Producto;
import com.cafeteria.coffe.productos.ProductoRepository;
import com.cafeteria.coffe.ventas.VentaService.ItemSolicitud;

/** Pruebas unitarias del módulo de ingreso de compra (productos y ventas simulados con Mockito). */
@ExtendWith(MockitoExtension.class)
class VentaServiceTest {

    @Mock
    ProductoRepository productos;

    @Mock
    VentaRepository ventas;

    @InjectMocks
    VentaService servicio;

    private Producto producto(String nombre, int precio, int stock, boolean activo) {
        return new Producto(nombre, "Café", precio, stock, activo);
    }

    @Test
    @DisplayName("PU-V1 una venta sin ítems es rechazada")
    void sinItems() {
        assertThatThrownBy(() -> servicio.registrar(List.of())).isInstanceOf(NegocioException.class);
    }

    @Test
    @DisplayName("PU-V2 el total suma precio por cantidad y se descuenta el stock")
    void totalYDescuento() {
        Producto cap = producto("Cappuccino", 2500, 20, true);
        when(productos.findById(1L)).thenReturn(Optional.of(cap));
        when(ventas.save(any(Venta.class))).thenAnswer(i -> i.getArgument(0));

        Venta v = servicio.registrar(List.of(new ItemSolicitud(1L, 2)));

        assertThat(v.getTotal()).isEqualTo(5000);
        assertThat(cap.getStock()).isEqualTo(18);
    }

    @Test
    @DisplayName("PU-V3 cantidad cero, negativa o excesiva es rechazada")
    void cantidadInvalida() {
        assertThatThrownBy(() -> servicio.registrar(List.of(new ItemSolicitud(1L, 0))))
                .isInstanceOf(NegocioException.class);
        assertThatThrownBy(() -> servicio.registrar(List.of(new ItemSolicitud(1L, -5))))
                .isInstanceOf(NegocioException.class);
        assertThatThrownBy(() -> servicio.registrar(List.of(new ItemSolicitud(1L, 1001))))
                .isInstanceOf(NegocioException.class);
        verify(ventas, never()).save(any());
    }

    @Test
    @DisplayName("PU-V4 stock insuficiente rechaza la venta y no descuenta")
    void stockInsuficiente() {
        Producto p = producto("Brownie", 2100, 3, true);
        when(productos.findById(1L)).thenReturn(Optional.of(p));

        assertThatThrownBy(() -> servicio.registrar(List.of(new ItemSolicitud(1L, 4))))
                .isInstanceOf(NegocioException.class).hasMessageContaining("Stock insuficiente");
        assertThat(p.getStock()).isEqualTo(3);
        verify(ventas, never()).save(any());
    }

    @Test
    @DisplayName("PU-V5 un producto desactivado no puede venderse")
    void productoDesactivado() {
        when(productos.findById(1L)).thenReturn(Optional.of(producto("Espresso", 1900, 25, false)));
        assertThatThrownBy(() -> servicio.registrar(List.of(new ItemSolicitud(1L, 1))))
                .isInstanceOf(NegocioException.class).hasMessageContaining("desactivado");
    }

    @Test
    @DisplayName("PU-V6 la misma línea repetida se acumula contra el stock")
    void lineasRepetidasSeAcumulan() {
        Producto p = producto("Brownie", 2100, 5, true);
        when(productos.findById(1L)).thenReturn(Optional.of(p));

        assertThatThrownBy(() -> servicio.registrar(List.of(new ItemSolicitud(1L, 3), new ItemSolicitud(1L, 3))))
                .isInstanceOf(NegocioException.class);
        assertThat(p.getStock()).isEqualTo(5);
    }

    @Test
    @DisplayName("PU-V7 un producto inexistente es rechazado")
    void productoInexistente() {
        when(productos.findById(77L)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> servicio.registrar(List.of(new ItemSolicitud(77L, 1))))
                .isInstanceOf(NegocioException.class).hasMessageContaining("ya no existe");
    }
}

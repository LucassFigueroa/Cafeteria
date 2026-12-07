package com.cafeteria.coffe.productos;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.cafeteria.coffe.comun.NegocioException;

/** Pruebas unitarias del módulo de ingreso de productos (repositorio simulado con Mockito). */
@ExtendWith(MockitoExtension.class)
class ProductoServiceTest {

    @Mock
    ProductoRepository repositorio;

    @InjectMocks
    ProductoService servicio;

    @Test
    @DisplayName("PU-P1 crea un producto válido y recorta espacios del nombre")
    void creaProductoValido() {
        when(repositorio.existsByNombreIgnoreCaseAndCategoriaIgnoreCase("Brownie", "Pastelería")).thenReturn(false);
        when(repositorio.save(any(Producto.class))).thenAnswer(i -> i.getArgument(0));

        Producto p = servicio.crear("  Brownie ", "Pastelería", 2100, 6, true);

        assertThat(p.getNombre()).isEqualTo("Brownie");
        assertThat(p.getStock()).isEqualTo(6);
    }

    @Test
    @DisplayName("PU-P2 rechaza precio negativo sin guardar")
    void rechazaPrecioNegativo() {
        assertThatThrownBy(() -> servicio.crear("Gratis", "Café", -1, 1, true)).isInstanceOf(NegocioException.class);
        verify(repositorio, never()).save(any());
    }

    @Test
    @DisplayName("PU-P3 rechaza stock negativo sin guardar")
    void rechazaStockNegativo() {
        assertThatThrownBy(() -> servicio.crear("Sin stock", "Café", 1000, -3, true))
                .isInstanceOf(NegocioException.class);
        verify(repositorio, never()).save(any());
    }

    @Test
    @DisplayName("PU-P4 rechaza nombre en blanco")
    void rechazaNombreEnBlanco() {
        assertThatThrownBy(() -> servicio.crear("   ", "Café", 1000, 1, true)).isInstanceOf(NegocioException.class);
    }

    @Test
    @DisplayName("PU-P5 rechaza nombre duplicado en la misma categoría")
    void rechazaDuplicado() {
        when(repositorio.existsByNombreIgnoreCaseAndCategoriaIgnoreCase("Latte", "Café")).thenReturn(true);
        assertThatThrownBy(() -> servicio.crear("Latte", "Café", 2800, 1, true)).isInstanceOf(NegocioException.class)
                .hasMessageContaining("Ya existe");
        verify(repositorio, never()).save(any());
    }

    @Test
    @DisplayName("PU-P6 eliminar un producto inexistente informa que no existe")
    void eliminarInexistente() {
        when(repositorio.existsById(99L)).thenReturn(false);
        assertThatThrownBy(() -> servicio.eliminar(99L)).isInstanceOf(NegocioException.class)
                .hasMessageContaining("no existe");
    }
}

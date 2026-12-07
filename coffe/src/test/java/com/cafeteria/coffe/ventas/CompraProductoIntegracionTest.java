package com.cafeteria.coffe.ventas;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import com.cafeteria.coffe.productos.ProductoRepository;

/** Integración real (HTTP + servicios + JPA + H2) entre el módulo de productos y el de compra. */
@SpringBootTest
@AutoConfigureMockMvc
class CompraProductoIntegracionTest {

    @Autowired
    MockMvc mvc;

    @Autowired
    ProductoRepository productos;

    private static final RequestPostProcessor ADMIN = user("admin").roles("ADMIN");

    private String crearProducto(String nombre, int precio, int stock) throws Exception {
        String cuerpo = mvc.perform(post("/api/productos").with(ADMIN).contentType(MediaType.APPLICATION_JSON)
                .content("{\"nombre\":\"" + nombre + "\",\"categoria\":\"Prueba\",\"precio\":" + precio
                        + ",\"stock\":" + stock + ",\"activo\":true}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        return cuerpo.replaceAll(".*\"id\":(\\d+).*", "$1");
    }

    private org.springframework.test.web.servlet.ResultActions vender(String id, int cantidad) throws Exception {
        return mvc.perform(post("/api/ventas").with(ADMIN).contentType(MediaType.APPLICATION_JSON)
                .content("{\"items\":[{\"productoId\":" + id + ",\"cantidad\":" + cantidad + "}]}"));
    }

    @Test
    @DisplayName("PI-C1 un producto recién ingresado se vende y su stock se descuenta")
    void ingresoYVenta() throws Exception {
        String id = crearProducto("Integracion-1", 2100, 6);
        vender(id, 4).andExpect(status().isCreated()).andExpect(jsonPath("$.total").value(8400));
        assertThat(productos.findById(Long.valueOf(id)).orElseThrow().getStock()).isEqualTo(2);
    }

    @Test
    @DisplayName("PI-C2 no se vende más que el stock ingresado y nada se descuenta")
    void stockInsuficiente() throws Exception {
        String id = crearProducto("Integracion-2", 1000, 3);
        vender(id, 4).andExpect(status().isConflict());
        assertThat(productos.findById(Long.valueOf(id)).orElseThrow().getStock()).isEqualTo(3);
    }

    @Test
    @DisplayName("PI-C3 cantidad cero, negativa o decimal responde 400 y no altera el stock")
    void cantidadesInvalidas() throws Exception {
        String id = crearProducto("Integracion-3", 1000, 10);
        vender(id, 0).andExpect(status().isBadRequest());
        vender(id, -5).andExpect(status().isBadRequest());
        mvc.perform(post("/api/ventas").with(ADMIN).contentType(MediaType.APPLICATION_JSON)
                .content("{\"items\":[{\"productoId\":" + id + ",\"cantidad\":1.5}]}"))
                .andExpect(status().isBadRequest());
        assertThat(productos.findById(Long.valueOf(id)).orElseThrow().getStock()).isEqualTo(10);
    }

    @Test
    @DisplayName("PI-C4 desactivar un producto impide venderlo")
    void productoDesactivado() throws Exception {
        String id = crearProducto("Integracion-4", 1000, 10);
        mvc.perform(put("/api/productos/" + id).with(ADMIN).contentType(MediaType.APPLICATION_JSON)
                .content("{\"nombre\":\"Integracion-4\",\"categoria\":\"Prueba\",\"precio\":1000,\"stock\":10,\"activo\":false}"))
                .andExpect(status().isOk());
        vender(id, 1).andExpect(status().isConflict());
    }

    @Test
    @DisplayName("PI-C5 editar el precio no cambia ventas anteriores y sí las nuevas")
    void editarPrecio() throws Exception {
        String id = crearProducto("Integracion-5", 2500, 10);
        vender(id, 1).andExpect(jsonPath("$.total").value(2500));
        mvc.perform(put("/api/productos/" + id).with(ADMIN).contentType(MediaType.APPLICATION_JSON)
                .content("{\"nombre\":\"Integracion-5\",\"categoria\":\"Prueba\",\"precio\":3000,\"stock\":9,\"activo\":true}"))
                .andExpect(status().isOk());
        vender(id, 1).andExpect(jsonPath("$.total").value(3000));
    }

    @Test
    @DisplayName("PI-C6 eliminar un producto conserva el historial de sus ventas y bloquea nuevas")
    void eliminarConservaHistorial() throws Exception {
        String id = crearProducto("Integracion-6", 2300, 5);
        vender(id, 1).andExpect(status().isCreated());
        mvc.perform(delete("/api/productos/" + id).with(ADMIN)).andExpect(status().isNoContent());
        vender(id, 1).andExpect(status().isNotFound());
        mvc.perform(get("/api/ventas").with(ADMIN)).andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.items[0].nombre=='Integracion-6')].total").value(2300));
    }

    @Test
    @DisplayName("PI-C7 la API rechaza precio negativo, stock negativo y nombre duplicado")
    void validacionesDeProducto() throws Exception {
        mvc.perform(post("/api/productos").with(ADMIN).contentType(MediaType.APPLICATION_JSON)
                .content("{\"nombre\":\"Neg\",\"categoria\":\"Prueba\",\"precio\":-1,\"stock\":1,\"activo\":true}"))
                .andExpect(status().isBadRequest());
        mvc.perform(post("/api/productos").with(ADMIN).contentType(MediaType.APPLICATION_JSON)
                .content("{\"nombre\":\"Neg\",\"categoria\":\"Prueba\",\"precio\":1,\"stock\":-4,\"activo\":true}"))
                .andExpect(status().isBadRequest());
        crearProducto("Integracion-7", 1000, 1);
        mvc.perform(post("/api/productos").with(ADMIN).contentType(MediaType.APPLICATION_JSON)
                .content("{\"nombre\":\"integracion-7\",\"categoria\":\"Prueba\",\"precio\":1,\"stock\":1,\"activo\":true}"))
                .andExpect(status().isConflict());
    }

    @Test
    @DisplayName("PI-C8 una venta con un ítem inválido no descuenta el stock de los ítems válidos")
    void ventaAtomica() throws Exception {
        String a = crearProducto("Integracion-8a", 1000, 10);
        mvc.perform(post("/api/ventas").with(ADMIN).contentType(MediaType.APPLICATION_JSON)
                .content("{\"items\":[{\"productoId\":" + a + ",\"cantidad\":2},{\"productoId\":999999,\"cantidad\":1}]}"))
                .andExpect(status().isNotFound());
        assertThat(productos.findById(Long.valueOf(a)).orElseThrow().getStock()).isEqualTo(10);
    }
}

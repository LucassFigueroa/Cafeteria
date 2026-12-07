package com.cafeteria.coffe.productos;

import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductoRepository extends JpaRepository<Producto, Long> {

    boolean existsByNombreIgnoreCaseAndCategoriaIgnoreCase(String nombre, String categoria);

    boolean existsByNombreIgnoreCaseAndCategoriaIgnoreCaseAndIdNot(String nombre, String categoria, Long id);
}

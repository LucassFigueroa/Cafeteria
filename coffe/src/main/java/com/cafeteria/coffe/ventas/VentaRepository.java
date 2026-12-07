package com.cafeteria.coffe.ventas;

import java.util.List;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VentaRepository extends JpaRepository<Venta, Long> {

    @EntityGraph(attributePaths = "items")
    List<Venta> findAllByOrderByIdDesc();
}

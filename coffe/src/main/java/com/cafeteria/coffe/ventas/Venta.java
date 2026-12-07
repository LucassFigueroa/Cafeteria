package com.cafeteria.coffe.ventas;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;

@Entity
@Table(name = "ventas")
public class Venta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private LocalDateTime fecha;

    @Column(nullable = false)
    private long total;

    @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true, mappedBy = "venta")
    private List<VentaItem> items = new ArrayList<>();

    protected Venta() {
    }

    public Venta(LocalDateTime fecha) {
        this.fecha = fecha;
    }

    public void agregar(VentaItem item) {
        item.asignar(this);
        items.add(item);
        total += item.getSubtotal();
    }

    public Long getId() {
        return id;
    }

    public LocalDateTime getFecha() {
        return fecha;
    }

    public long getTotal() {
        return total;
    }

    public List<VentaItem> getItems() {
        return items;
    }
}

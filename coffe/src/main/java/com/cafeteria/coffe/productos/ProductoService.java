package com.cafeteria.coffe.productos;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cafeteria.coffe.comun.NegocioException;
import com.cafeteria.coffe.comun.NegocioException.Tipo;

/** Módulo de ingreso de productos: aplica en el servidor las reglas que el formulario solo sugiere. */
@Service
public class ProductoService {

    public static final int PRECIO_MAXIMO = 10_000_000;
    public static final int STOCK_MAXIMO = 100_000;

    private final ProductoRepository repositorio;

    public ProductoService(ProductoRepository repositorio) {
        this.repositorio = repositorio;
    }

    @Transactional(readOnly = true)
    public List<Producto> listar() {
        return repositorio.findAll();
    }

    @Transactional
    public Producto crear(String nombre, String categoria, int precio, int stock, boolean activo) {
        String n = limpiar(nombre);
        String c = limpiar(categoria);
        validar(n, c, precio, stock);
        if (repositorio.existsByNombreIgnoreCaseAndCategoriaIgnoreCase(n, c)) {
            throw new NegocioException(Tipo.CONFLICTO, "Ya existe un producto con ese nombre en la categoría " + c + ".");
        }
        return repositorio.save(new Producto(n, c, precio, stock, activo));
    }

    @Transactional
    public Producto actualizar(Long id, String nombre, String categoria, int precio, int stock, boolean activo) {
        Producto p = repositorio.findById(id)
                .orElseThrow(() -> new NegocioException(Tipo.NO_ENCONTRADO, "El producto no existe."));
        String n = limpiar(nombre);
        String c = limpiar(categoria);
        validar(n, c, precio, stock);
        if (repositorio.existsByNombreIgnoreCaseAndCategoriaIgnoreCaseAndIdNot(n, c, id)) {
            throw new NegocioException(Tipo.CONFLICTO, "Ya existe un producto con ese nombre en la categoría " + c + ".");
        }
        p.actualizar(n, c, precio, stock, activo);
        return p;
    }

    @Transactional
    public void eliminar(Long id) {
        if (!repositorio.existsById(id)) {
            throw new NegocioException(Tipo.NO_ENCONTRADO, "El producto no existe.");
        }
        repositorio.deleteById(id);
    }

    private static String limpiar(String texto) {
        return texto == null ? "" : texto.trim();
    }

    private static void validar(String nombre, String categoria, int precio, int stock) {
        if (nombre.isEmpty() || nombre.length() > 60) {
            throw new NegocioException(Tipo.INVALIDO, "El nombre es obligatorio (máximo 60 caracteres).");
        }
        if (categoria.isEmpty() || categoria.length() > 40) {
            throw new NegocioException(Tipo.INVALIDO, "La categoría es obligatoria (máximo 40 caracteres).");
        }
        if (precio < 1 || precio > PRECIO_MAXIMO) {
            throw new NegocioException(Tipo.INVALIDO, "El precio debe estar entre 1 y " + PRECIO_MAXIMO + ".");
        }
        if (stock < 0 || stock > STOCK_MAXIMO) {
            throw new NegocioException(Tipo.INVALIDO, "El stock debe estar entre 0 y " + STOCK_MAXIMO + ".");
        }
    }
}

import { TestBed } from '@angular/core/testing';

import { CafeteriaService } from '../core/services/cafeteria.service';
import { Producto } from '../core/models/producto.model';

/**
 * Evaluación Final Transversal - pruebas unitarias (PU) y de integración (PI) entre el módulo
 * de INGRESO DE PRODUCTOS (crear / editar / desactivar / eliminar) y el de INGRESO DE COMPRA
 * (registro de venta que descuenta stock). Cada prueba conserva el código del plan (EX-xx).
 */

const PRODUCTOS_KEY = 'coffeeflow_productos';
const VENTAS_KEY = 'coffeeflow_ventas';

function servicio(): CafeteriaService {
  return TestBed.inject(CafeteriaService);
}

function porNombre(s: CafeteriaService, nombre: string): Producto {
  const p = s.productos().find(x => x.nombre === nombre);
  if (!p) {
    throw new Error(`No existe ${nombre}`);
  }
  return p;
}

function nuevo(s: CafeteriaService, datos: Partial<Omit<Producto, 'id'>> = {}): Producto {
  const antes = new Set(s.productos().map(p => p.id));
  s.crearProducto({ nombre: 'Prueba', categoria: 'Café', precio: 1000, stock: 10, activo: true, ...datos });
  return s.productos().find(p => !antes.has(p.id)) as Producto;
}

describe('Examen - módulo productos y módulo compra', () => {

  beforeEach(() => {
    localStorage.clear();
    TestBed.resetTestingModule();
  });

  // ---------------------------------------------------------------- UNITARIAS: productos
  describe('Unitarias del módulo de ingreso de productos', () => {

    it('EX-01 un producto nuevo recibe id correlativo y se persiste', () => {
      const s = servicio();
      const p = nuevo(s, { nombre: 'Brownie' });
      expect(p.id).toBe(9);
      expect(JSON.parse(localStorage.getItem(PRODUCTOS_KEY) ?? '[]').length).toBe(9);
    });

    it('EX-02 editar un producto conserva su id y actualiza los datos', () => {
      const s = servicio();
      const p = porNombre(s, 'Latte');
      s.actualizarProducto(p.id, { nombre: 'Latte grande', categoria: 'Café', precio: 3000, stock: 15, activo: true });
      expect(porNombre(s, 'Latte grande').id).toBe(p.id);
      expect(porNombre(s, 'Latte grande').precio).toBe(3000);
    });

    it('EX-03 eliminar un producto lo quita del catálogo persistido', () => {
      const s = servicio();
      const p = porNombre(s, 'Té verde');
      s.eliminarProducto(p.id);
      expect(s.productos().some(x => x.id === p.id)).toBe(false);
      expect(JSON.parse(localStorage.getItem(PRODUCTOS_KEY) ?? '[]').some((x: Producto) => x.id === p.id)).toBe(false);
    });

    it('EX-04 el servicio rechaza un producto con precio negativo', () => {
      const s = servicio();
      const antes = s.productos().length;
      try { nuevo(s, { nombre: 'Gratis', precio: -500 }); } catch { /* rechazo válido */ }
      expect(s.productos().length).toBe(antes);
    });

    it('EX-05 el servicio rechaza un producto con stock negativo', () => {
      const s = servicio();
      const antes = s.productos().length;
      try { nuevo(s, { nombre: 'Sin existencias', stock: -3 }); } catch { /* rechazo válido */ }
      expect(s.productos().length).toBe(antes);
    });

    it('EX-06 el servicio rechaza un producto con nombre vacío', () => {
      const s = servicio();
      const antes = s.productos().length;
      try { nuevo(s, { nombre: '   ' }); } catch { /* rechazo válido */ }
      expect(s.productos().length).toBe(antes);
    });

    it('EX-07 el servicio rechaza un nombre duplicado dentro de la misma categoría', () => {
      const s = servicio();
      const antes = s.productos().length;
      try { nuevo(s, { nombre: 'Latte', categoria: 'Café' }); } catch { /* rechazo válido */ }
      expect(s.productos().length).toBe(antes);
    });
  });

  // ---------------------------------------------------------------- UNITARIAS: compra
  describe('Unitarias del módulo de ingreso de compra', () => {

    it('EX-08 una venta sin ítems es rechazada', () => {
      const r = servicio().registrarVenta([]);
      expect(r.ok).toBe(false);
    });

    it('EX-09 el total de la venta es la suma de precio por cantidad', () => {
      const s = servicio();
      const cap = porNombre(s, 'Cappuccino');
      const cro = porNombre(s, 'Croissant');
      const r = s.registrarVenta([{ productoId: cap.id, cantidad: 2 }, { productoId: cro.id, cantidad: 1 }]);
      expect(r.ok).toBe(true);
      expect(r.venta?.total).toBe(2 * 2500 + 1900);
    });

    it('EX-10 una venta con cantidad cero es rechazada', () => {
      const s = servicio();
      const p = porNombre(s, 'Latte');
      const r = s.registrarVenta([{ productoId: p.id, cantidad: 0 }]);
      expect(r.ok).toBe(false);
    });

    it('EX-11 una venta con cantidad negativa es rechazada y no altera el stock', () => {
      const s = servicio();
      const p = porNombre(s, 'Latte');
      const stock = p.stock;
      const r = s.registrarVenta([{ productoId: p.id, cantidad: -5 }]);
      expect(r.ok).toBe(false);
      expect(porNombre(s, 'Latte').stock).toBe(stock);
    });

    it('EX-12 una venta con cantidad decimal es rechazada', () => {
      const s = servicio();
      const p = porNombre(s, 'Latte');
      const r = s.registrarVenta([{ productoId: p.id, cantidad: 1.5 }]);
      expect(r.ok).toBe(false);
    });
  });

  // ---------------------------------------------------------------- INTEGRACIÓN productos -> compra
  describe('Integración entre productos y compra', () => {

    it('EX-13 un producto recién ingresado puede venderse y su stock se descuenta', () => {
      const s = servicio();
      const p = nuevo(s, { nombre: 'Brownie', precio: 2100, stock: 6 });
      const r = s.registrarVenta([{ productoId: p.id, cantidad: 4 }]);
      expect(r.ok).toBe(true);
      expect(r.venta?.items[0].nombre).toBe('Brownie');
      expect(porNombre(s, 'Brownie').stock).toBe(2);
    });

    it('EX-14 no se puede vender más que el stock ingresado y nada se descuenta', () => {
      const s = servicio();
      const p = nuevo(s, { nombre: 'Brownie', stock: 3 });
      const antes = s.ventas().length;
      const r = s.registrarVenta([{ productoId: p.id, cantidad: 4 }]);
      expect(r.ok).toBe(false);
      expect(porNombre(s, 'Brownie').stock).toBe(3);
      expect(s.ventas().length).toBe(antes);
    });

    it('EX-15 un producto desactivado no puede venderse', () => {
      const s = servicio();
      const p = porNombre(s, 'Espresso');
      s.actualizarProducto(p.id, { nombre: p.nombre, categoria: p.categoria, precio: p.precio, stock: p.stock, activo: false });
      const r = s.registrarVenta([{ productoId: p.id, cantidad: 1 }]);
      expect(r.ok).toBe(false);
      expect(r.mensaje).toContain('desactivado');
    });

    it('EX-16 un producto eliminado no puede venderse', () => {
      const s = servicio();
      const p = porNombre(s, 'Americano');
      s.eliminarProducto(p.id);
      const r = s.registrarVenta([{ productoId: p.id, cantidad: 1 }]);
      expect(r.ok).toBe(false);
    });

    it('EX-17 editar el precio no modifica las ventas ya registradas y sí las nuevas', () => {
      const s = servicio();
      const p = porNombre(s, 'Cappuccino');
      const v1 = s.registrarVenta([{ productoId: p.id, cantidad: 1 }]).venta;
      s.actualizarProducto(p.id, { nombre: p.nombre, categoria: p.categoria, precio: 3000, stock: porNombre(s, 'Cappuccino').stock, activo: true });
      const v2 = s.registrarVenta([{ productoId: p.id, cantidad: 1 }]).venta;
      expect(v1?.total).toBe(2500);
      expect(v2?.total).toBe(3000);
      expect(s.ventas().find(v => v.id === v1?.id)?.total).toBe(2500);
    });

    it('EX-18 eliminar un producto conserva el detalle histórico de sus ventas', () => {
      const s = servicio();
      const p = porNombre(s, 'Muffin de chocolate');
      const venta = s.registrarVenta([{ productoId: p.id, cantidad: 1 }]).venta;
      s.eliminarProducto(p.id);
      const guardada = s.ventas().find(v => v.id === venta?.id);
      expect(guardada?.items[0].nombre).toBe('Muffin de chocolate');
      expect(guardada?.total).toBe(2300);
    });

    it('EX-19 la misma línea repetida se acumula contra el stock disponible', () => {
      const s = servicio();
      const p = nuevo(s, { nombre: 'Brownie', stock: 5 });
      const r = s.registrarVenta([{ productoId: p.id, cantidad: 3 }, { productoId: p.id, cantidad: 3 }]);
      expect(r.ok).toBe(false);
      expect(porNombre(s, 'Brownie').stock).toBe(5);
    });

    it('EX-20 reducir el stock desde el catálogo afecta la siguiente venta', () => {
      const s = servicio();
      const p = porNombre(s, 'Latte');
      s.actualizarProducto(p.id, { nombre: p.nombre, categoria: p.categoria, precio: p.precio, stock: 1, activo: true });
      expect(s.registrarVenta([{ productoId: p.id, cantidad: 2 }]).ok).toBe(false);
      expect(s.registrarVenta([{ productoId: p.id, cantidad: 1 }]).ok).toBe(true);
      expect(porNombre(s, 'Latte').stock).toBe(0);
    });

    it('EX-21 la venta queda persistida junto con el nuevo stock', () => {
      const s = servicio();
      const p = porNombre(s, 'Cappuccino');
      const r = s.registrarVenta([{ productoId: p.id, cantidad: 2 }]);
      const ventas = JSON.parse(localStorage.getItem(VENTAS_KEY) ?? '[]');
      const prods = JSON.parse(localStorage.getItem(PRODUCTOS_KEY) ?? '[]');
      expect(ventas[0].id).toBe(r.venta?.id);
      expect(prods.find((x: Producto) => x.id === p.id).stock).toBe(18);
    });

    it('EX-22 una venta con un ítem inválido no descuenta stock de los ítems válidos', () => {
      const s = servicio();
      const cap = porNombre(s, 'Cappuccino');
      const lat = porNombre(s, 'Latte');
      const r = s.registrarVenta([{ productoId: cap.id, cantidad: 2 }, { productoId: lat.id, cantidad: -1 }]);
      expect(r.ok).toBe(false);
      expect(porNombre(s, 'Cappuccino').stock).toBe(20);
      expect(porNombre(s, 'Latte').stock).toBe(15);
    });
  });
});

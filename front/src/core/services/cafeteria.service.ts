import { Injectable, signal } from '@angular/core';

import { Producto } from '../models/producto.model';
import {
  Venta,
  VentaItem,
  VentaRequestItem
} from '../models/venta.model';

export interface ResultadoProducto {
  ok: boolean;
  mensaje: string;
}

export interface ResultadoVenta {
  ok: boolean;
  mensaje: string;
  venta?: Venta;
}

@Injectable({
  providedIn: 'root'
})
export class CafeteriaService {

  private readonly PRODUCTOS_KEY = 'coffeeflow_productos';
  private readonly VENTAS_KEY = 'coffeeflow_ventas';

  private readonly productosState = signal<Producto[]>([]);
  private readonly ventasState = signal<Venta[]>([]);

  readonly productos = this.productosState.asReadonly();
  readonly ventas = this.ventasState.asReadonly();

  constructor() {
    this.cargarDatos();
  }

  // =====================================================
  // DATOS INICIALES
  // =====================================================

  private cargarDatos(): void {

    // AF3 DEF-02: si una clave no existe o contiene datos corruptos se usan los datos demo
    const productos =
      this.leerLista<Producto>(this.PRODUCTOS_KEY);

    if (productos) {
      this.productosState.set(productos);
    } else {
      this.productosState.set(this.productosDemo());
      this.guardarProductos();
    }

    const ventas =
      this.leerLista<Venta>(this.VENTAS_KEY);

    if (ventas) {
      this.ventasState.set(ventas);
    } else {
      this.ventasState.set(this.ventasDemo());
      this.guardarVentas();
    }
  }

  private leerLista<T>(clave: string): T[] | null {

    const texto = localStorage.getItem(clave);

    if (!texto) {
      return null;
    }

    try {
      const datos: unknown = JSON.parse(texto);
      return Array.isArray(datos) ? datos as T[] : null;
    } catch {
      return null;
    }
  }

  private productosDemo(): Producto[] {

    return [
      {
        id: 1,
        nombre: 'Cappuccino',
        categoria: 'Café',
        precio: 2500,
        stock: 20,
        activo: true
      },
      {
        id: 2,
        nombre: 'Latte',
        categoria: 'Café',
        precio: 2800,
        stock: 15,
        activo: true
      },
      {
        id: 3,
        nombre: 'Espresso',
        categoria: 'Café',
        precio: 1900,
        stock: 25,
        activo: true
      },
      {
        id: 4,
        nombre: 'Americano',
        categoria: 'Café',
        precio: 2200,
        stock: 18,
        activo: true
      },
      {
        id: 5,
        nombre: 'Croissant',
        categoria: 'Pastelería',
        precio: 1900,
        stock: 8,
        activo: true
      },
      {
        id: 6,
        nombre: 'Muffin de chocolate',
        categoria: 'Pastelería',
        precio: 2300,
        stock: 4,
        activo: true
      },
      {
        id: 7,
        nombre: 'Sándwich ave palta',
        categoria: 'Sándwich',
        precio: 4200,
        stock: 7,
        activo: true
      },
      {
        id: 8,
        nombre: 'Té verde',
        categoria: 'Té',
        precio: 1800,
        stock: 12,
        activo: true
      }
    ];
  }

  private ventasDemo(): Venta[] {

    const hoy = this.fechaLocal(new Date());

    return [
      {
        id: 1003,
        fecha: `${hoy}T11:20:00`,
        total: 6900,
        items: [
          {
            productoId: 1,
            nombre: 'Cappuccino',
            cantidad: 2,
            precioUnitario: 2500,
            subtotal: 5000
          },
          {
            productoId: 5,
            nombre: 'Croissant',
            cantidad: 1,
            precioUnitario: 1900,
            subtotal: 1900
          }
        ]
      },
      {
        id: 1002,
        fecha: `${hoy}T10:05:00`,
        total: 5000,
        items: [
          {
            productoId: 2,
            nombre: 'Latte',
            cantidad: 1,
            precioUnitario: 2800,
            subtotal: 2800
          },
          {
            productoId: 4,
            nombre: 'Americano',
            cantidad: 1,
            precioUnitario: 2200,
            subtotal: 2200
          }
        ]
      },
      {
        id: 1001,
        fecha: `${hoy}T09:15:00`,
        total: 4200,
        items: [
          {
            productoId: 7,
            nombre: 'Sándwich ave palta',
            cantidad: 1,
            precioUnitario: 4200,
            subtotal: 4200
          }
        ]
      }
    ];
  }

  // =====================================================
  // CRUD PRODUCTOS
  // =====================================================

  crearProducto(
    producto: Omit<Producto, 'id'>
  ): ResultadoProducto {

    // Examen DEF-15: el servicio valida aunque el formulario ya lo haga (defensa en profundidad)
    const error =
      this.validarProducto(producto);

    if (error) {
      return { ok: false, mensaje: error };
    }

    const productos = this.productosState();

    const nuevoId =
      productos.length > 0
        ? Math.max(...productos.map(p => p.id)) + 1
        : 1;

    const nuevoProducto: Producto = {
      id: nuevoId,
      ...producto,
      nombre: producto.nombre.trim()
    };

    this.productosState.update(
      actuales => [
        nuevoProducto,
        ...actuales
      ]
    );

    this.guardarProductos();

    return { ok: true, mensaje: 'Producto guardado correctamente.' };
  }

  actualizarProducto(
    id: number,
    cambios: Omit<Producto, 'id'>
  ): ResultadoProducto {

    const error =
      this.validarProducto(cambios, id);

    if (error) {
      return { ok: false, mensaje: error };
    }

    this.productosState.update(
      productos =>
        productos.map(producto =>
          producto.id === id
            ? {
                id,
                ...cambios,
                nombre: cambios.nombre.trim()
              }
            : producto
        )
    );

    this.guardarProductos();

    return { ok: true, mensaje: 'Producto guardado correctamente.' };
  }

  /** Devuelve el mensaje del primer incumplimiento o null si el producto es válido. */
  private validarProducto(
    datos: Omit<Producto, 'id'>,
    idExcluido?: number
  ): string | null {

    const nombre =
      (datos.nombre ?? '').trim();

    if (nombre === '') {
      return 'El nombre es obligatorio.';
    }

    if (!Number.isInteger(datos.precio) || datos.precio < 1) {
      return 'El precio debe ser un número entero mayor o igual a 1.';
    }

    if (!Number.isInteger(datos.stock) || datos.stock < 0) {
      return 'El stock debe ser un número entero mayor o igual a 0.';
    }

    const repetido =
      this.productosState().some(p =>
        p.id !== idExcluido &&
        p.categoria === datos.categoria &&
        p.nombre.trim().toLowerCase() === nombre.toLowerCase()
      );

    if (repetido) {
      return `Ya existe "${nombre}" en la categoría ${datos.categoria}.`;
    }

    return null;
  }

  eliminarProducto(id: number): void {

    this.productosState.update(
      productos =>
        productos.filter(
          producto => producto.id !== id
        )
    );

    this.guardarProductos();
  }

  // =====================================================
  // VENTAS
  // =====================================================

  registrarVenta(
    items: VentaRequestItem[]
  ): ResultadoVenta {

    if (items.length === 0) {

      return {
        ok: false,
        mensaje: 'No existen productos en la venta.'
      };
    }

    // Examen DEF-16: la cantidad debe ser un entero >= 1 (antes una cantidad negativa aumentaba el stock)
    if (items.some(i => !Number.isInteger(i.cantidad) || i.cantidad < 1)) {

      return {
        ok: false,
        mensaje: 'La cantidad debe ser un número entero mayor o igual a 1.'
      };
    }

    const productosActuales =
      this.productosState();

    // AF3 DEF-03: cantidades acumuladas por producto
    const solicitado = new Map<number, number>();

    items.forEach(i =>
      solicitado.set(i.productoId, (solicitado.get(i.productoId) ?? 0) + i.cantidad)
    );

    const detalleVenta: VentaItem[] = [];

    for (const item of items) {

      const producto =
        productosActuales.find(
          p => p.id === item.productoId
        );

      if (!producto) {

        return {
          ok: false,
          mensaje: 'Uno de los productos ya no existe.'
        };
      }

      if (!producto.activo) {

        return {
          ok: false,
          mensaje: `${producto.nombre} está desactivado.`
        };
      }

      if (producto.stock < (solicitado.get(producto.id) ?? 0)) {

        return {
          ok: false,
          mensaje: `Stock insuficiente para ${producto.nombre}.`
        };
      }

      detalleVenta.push({
        productoId: producto.id,
        nombre: producto.nombre,
        cantidad: item.cantidad,
        precioUnitario: producto.precio,
        subtotal: producto.precio * item.cantidad
      });
    }

    const total =
      detalleVenta.reduce(
        (suma, item) =>
          suma + item.subtotal,
        0
      );

    const ventasActuales =
      this.ventasState();

    const nuevoId =
      ventasActuales.length > 0
        ? Math.max(
            ...ventasActuales.map(v => v.id)
          ) + 1
        : 1001;

    const venta: Venta = {
      id: nuevoId,
      fecha: this.fechaHoraLocal(new Date()),
      total,
      items: detalleVenta
    };

    const cantidades =
      new Map<number, number>();

    solicitado.forEach((cantidad, productoId) =>
      cantidades.set(productoId, cantidad)
    );

    this.productosState.update(
      productos =>
        productos.map(producto => {

          const cantidad =
            cantidades.get(producto.id) ?? 0;

          return {
            ...producto,
            stock: producto.stock - cantidad
          };
        })
    );

    this.ventasState.update(
      ventas => [
        venta,
        ...ventas
      ]
    );

    this.guardarProductos();
    this.guardarVentas();

    return {
      ok: true,
      mensaje: `Venta #${venta.id} registrada correctamente.`,
      venta
    };
  }

  // =====================================================
  // REPORTES
  // =====================================================

  ventasEntre(
    desde: string,
    hasta: string
  ): Venta[] {

    const inicio =
      desde === '' ? '0000-01-01' : desde;

    const fin =
      hasta === '' ? '9999-12-31' : hasta;

    return this.ventasState()
      .filter(venta => {

        const fecha =
          venta.fecha.substring(0, 10);

        return (
          fecha >= inicio &&
          fecha <= fin
        );

      })
      .sort(
        (a, b) =>
          b.fecha.localeCompare(a.fecha)
      );
  }

  // =====================================================
  // LOCAL STORAGE
  // =====================================================

  private guardarProductos(): void {

    localStorage.setItem(
      this.PRODUCTOS_KEY,
      JSON.stringify(
        this.productosState()
      )
    );
  }

  private guardarVentas(): void {

    localStorage.setItem(
      this.VENTAS_KEY,
      JSON.stringify(
        this.ventasState()
      )
    );
  }

  // =====================================================
  // FECHAS
  // =====================================================

  private fechaLocal(
    fecha: Date
  ): string {

    const year =
      fecha.getFullYear();

    const month =
      String(
        fecha.getMonth() + 1
      ).padStart(2, '0');

    const day =
      String(
        fecha.getDate()
      ).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  private fechaHoraLocal(
    fecha: Date
  ): string {

    const dia =
      this.fechaLocal(fecha);

    const hora =
      String(
        fecha.getHours()
      ).padStart(2, '0');

    const minutos =
      String(
        fecha.getMinutes()
      ).padStart(2, '0');

    const segundos =
      String(
        fecha.getSeconds()
      ).padStart(2, '0');

    return `${dia}T${hora}:${minutos}:${segundos}`;
  }
}
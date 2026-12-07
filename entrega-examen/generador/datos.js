// Fuente única de verdad del inventario de pruebas del examen (plan, matriz, registro y plan de mejora).
// Los resultados numéricos finales se leen de los archivos de evidencia en gen_examen.js; aquí solo va el inventario.

// Segmentos del sistema bajo prueba (columnas de la matriz de trazabilidad)
const SEGMENTOS = [
  ['S1', 'Servicio de productos (front)', 'CafeteriaService.crearProducto / actualizarProducto / eliminarProducto'],
  ['S2', 'Formulario de ingreso de productos', 'ProductoList: validadores y mensajes'],
  ['S3', 'Servicio de compra (front)', 'CafeteriaService.registrarVenta'],
  ['S4', 'Pantalla de ingreso de compra', 'NuevaVenta: carrito, stock, confirmación'],
  ['S5', 'Integración productos ↔ compra', 'Stock, precio, estado y eliminación frente a ventas'],
  ['S6', 'Autenticación y sesión', 'AuthService, authGuard, Login, API /api/auth'],
  ['S7', 'API de productos (backend)', 'ProductoService / ProductoController / JPA'],
  ['S8', 'API de compra (backend)', 'VentaService / VentaController / JPA'],
  ['S9', 'Atributos de calidad', 'Seguridad, rendimiento y calidad estática']
];

// [id, segmentos, tipo, método, herramienta, descripción corta, requisito]
const CASOS = [
  // --- Unitarias front: ingreso de productos
  ['EX-01', 'S1', 'Unitaria', 'Automática', 'Vitest', 'Producto nuevo recibe id correlativo y se persiste', 'RF-09'],
  ['EX-02', 'S1', 'Unitaria', 'Automática', 'Vitest', 'Editar conserva el id y actualiza los datos', 'RF-11'],
  ['EX-03', 'S1', 'Unitaria', 'Automática', 'Vitest', 'Eliminar quita el producto del catálogo persistido', 'RF-12'],
  ['EX-04', 'S1', 'Unitaria', 'Automática', 'Vitest', 'El servicio rechaza precio negativo', 'RF-15'],
  ['EX-05', 'S1', 'Unitaria', 'Automática', 'Vitest', 'El servicio rechaza stock negativo', 'RF-15'],
  ['EX-06', 'S1', 'Unitaria', 'Automática', 'Vitest', 'El servicio rechaza nombre vacío', 'RF-15'],
  ['EX-07', 'S1', 'Unitaria', 'Automática', 'Vitest', 'El servicio rechaza nombre duplicado en la categoría', 'RF-15'],
  // --- Unitarias front: ingreso de compra
  ['EX-08', 'S3', 'Unitaria', 'Automática', 'Vitest', 'Venta sin ítems es rechazada', 'RF-20'],
  ['EX-09', 'S3', 'Unitaria', 'Automática', 'Vitest', 'Total = suma de precio × cantidad', 'RF-18'],
  ['EX-10', 'S3', 'Unitaria', 'Automática', 'Vitest', 'Cantidad cero es rechazada', 'RF-20'],
  ['EX-11', 'S3', 'Unitaria', 'Automática', 'Vitest', 'Cantidad negativa es rechazada y no altera el stock', 'RF-20'],
  ['EX-12', 'S3', 'Unitaria', 'Automática', 'Vitest', 'Cantidad decimal es rechazada', 'RF-20'],
  // --- Integración front productos <-> compra
  ['EX-13', 'S5', 'Integración', 'Automática', 'Vitest', 'Producto recién ingresado se vende y descuenta stock', 'RF-09, RF-19'],
  ['EX-14', 'S5', 'Integración', 'Automática', 'Vitest', 'No se vende más que el stock ingresado', 'RF-20'],
  ['EX-15', 'S5', 'Integración', 'Automática', 'Vitest', 'Producto desactivado no puede venderse', 'RF-11, RF-20'],
  ['EX-16', 'S5', 'Integración', 'Automática', 'Vitest', 'Producto eliminado no puede venderse', 'RF-12, RF-20'],
  ['EX-17', 'S5', 'Integración', 'Automática', 'Vitest', 'Editar el precio no cambia ventas ya registradas', 'RF-11, RF-19'],
  ['EX-18', 'S5', 'Integración', 'Automática', 'Vitest', 'Eliminar conserva el historial de ventas', 'RF-12'],
  ['EX-19', 'S5', 'Integración', 'Automática', 'Vitest', 'Línea repetida se acumula contra el stock', 'RF-20'],
  ['EX-20', 'S5', 'Integración', 'Automática', 'Vitest', 'Reducir stock en catálogo afecta la siguiente venta', 'RF-11, RF-20'],
  ['EX-21', 'S5', 'Integración', 'Automática', 'Vitest', 'Venta y nuevo stock quedan persistidos', 'RF-19'],
  ['EX-22', 'S5', 'Integración', 'Automática', 'Vitest', 'Ítem inválido no descuenta stock de los válidos', 'RF-20'],
  // --- Backend unitarias
  ['PU-P1', 'S7', 'Unitaria', 'Automática', 'JUnit 5 + Mockito', 'Crea producto válido y recorta espacios', 'RF-09'],
  ['PU-P2', 'S7', 'Unitaria', 'Automática', 'JUnit 5 + Mockito', 'Rechaza precio negativo sin guardar', 'RF-15'],
  ['PU-P3', 'S7', 'Unitaria', 'Automática', 'JUnit 5 + Mockito', 'Rechaza stock negativo sin guardar', 'RF-15'],
  ['PU-P4', 'S7', 'Unitaria', 'Automática', 'JUnit 5 + Mockito', 'Rechaza nombre en blanco', 'RF-15'],
  ['PU-P5', 'S7', 'Unitaria', 'Automática', 'JUnit 5 + Mockito', 'Rechaza nombre duplicado en la categoría', 'RF-15'],
  ['PU-P6', 'S7', 'Unitaria', 'Automática', 'JUnit 5 + Mockito', 'Eliminar inexistente informa que no existe', 'RF-12'],
  ['PU-V1', 'S8', 'Unitaria', 'Automática', 'JUnit 5 + Mockito', 'Venta sin ítems es rechazada', 'RF-20'],
  ['PU-V2', 'S8', 'Unitaria', 'Automática', 'JUnit 5 + Mockito', 'Total suma precio × cantidad y descuenta stock', 'RF-18, RF-19'],
  ['PU-V3', 'S8', 'Unitaria', 'Automática', 'JUnit 5 + Mockito', 'Cantidad cero, negativa o excesiva es rechazada', 'RF-20'],
  ['PU-V4', 'S8', 'Unitaria', 'Automática', 'JUnit 5 + Mockito', 'Stock insuficiente rechaza sin descontar', 'RF-20'],
  ['PU-V5', 'S8', 'Unitaria', 'Automática', 'JUnit 5 + Mockito', 'Producto desactivado no se vende', 'RF-20'],
  ['PU-V6', 'S8', 'Unitaria', 'Automática', 'JUnit 5 + Mockito', 'Línea repetida se acumula contra el stock', 'RF-20'],
  ['PU-V7', 'S8', 'Unitaria', 'Automática', 'JUnit 5 + Mockito', 'Producto inexistente es rechazado', 'RF-20'],
  // --- Backend integración compra/producto
  ['PI-C1', 'S5, S7, S8', 'Integración', 'Automática', 'JUnit 5 + MockMvc + H2', 'Producto ingresado se vende y su stock baja', 'RF-09, RF-19'],
  ['PI-C2', 'S5, S7, S8', 'Integración', 'Automática', 'JUnit 5 + MockMvc + H2', 'No se vende más que el stock ingresado', 'RF-20'],
  ['PI-C3', 'S5, S8', 'Integración', 'Automática', 'JUnit 5 + MockMvc + H2', 'Cantidad 0, −5 o 1,5 responde 400 sin alterar stock', 'RF-20'],
  ['PI-C4', 'S5, S7, S8', 'Integración', 'Automática', 'JUnit 5 + MockMvc + H2', 'Desactivar un producto impide venderlo', 'RF-11, RF-20'],
  ['PI-C5', 'S5, S7, S8', 'Integración', 'Automática', 'JUnit 5 + MockMvc + H2', 'Editar precio no cambia ventas anteriores', 'RF-11, RF-19'],
  ['PI-C6', 'S5, S7, S8', 'Integración', 'Automática', 'JUnit 5 + MockMvc + H2', 'Eliminar conserva el historial y bloquea nuevas ventas', 'RF-12, RF-20'],
  ['PI-C7', 'S7', 'Integración', 'Automática', 'JUnit 5 + MockMvc + H2', 'API rechaza precio/stock negativo y duplicado', 'RF-15'],
  ['PI-C8', 'S5, S8', 'Integración', 'Automática', 'JUnit 5 + MockMvc + H2', 'Venta con ítem inválido no descuenta los válidos', 'RF-20'],
  // --- Autenticación
  ['PI-A1', 'S6', 'Integración', 'Automática', 'JUnit 5 + MockMvc + H2', 'Login válido entrega token y /sesion lo acepta', 'RF-01'],
  ['PI-A2', 'S6', 'Integración', 'Automática', 'JUnit 5 + MockMvc + H2', 'Contraseña incorrecta: 401 con mensaje genérico', 'RF-02'],
  ['PI-A3', 'S6', 'Integración', 'Automática', 'JUnit 5 + MockMvc + H2', 'Usuario inexistente responde igual (no filtra datos)', 'RNF-05'],
  ['PI-A4', 'S6', 'Integración', 'Automática', 'JUnit 5 + MockMvc + H2', 'Sin token la API responde 401', 'RF-04'],
  ['PI-A5', 'S6', 'Integración', 'Automática', 'JUnit 5 + MockMvc + H2', 'Token con otra firma o vencido es rechazado', 'RNF-05'],
  ['PI-A6', 'S6', 'Integración', 'Automática', 'JUnit 5 + MockMvc + H2', 'Contraseña almacenada con BCrypt', 'RNF-06'],
  ['PI-A7', 'S6', 'Integración', 'Automática', 'JUnit 5 + MockMvc + H2', 'Cinco intentos fallidos bloquean (429)', 'RNF-05'],
  ['PI-A8', 'S6', 'Integración', 'Automática', 'JUnit 5 + MockMvc + H2', 'Encabezados X-Content-Type-Options y X-Frame-Options', 'RNF-05'],
  ['PI-A9', 'S6', 'Integración', 'Automática', 'JUnit 5 + MockMvc + H2', 'CORS solo admite el origen del front', 'RNF-05'],
  ['PU-S1', 'S6', 'Unitaria', 'Automática', 'JUnit 5', 'Secreto de firma corto igualmente emite y valida tokens', 'RNF-05'],
  ['PU-S2', 'S6', 'Unitaria', 'Automática', 'JUnit 5', 'Secretos distintos no validan tokens ajenos', 'RNF-05'],
  ['PU-S3', 'S6', 'Unitaria', 'Automática', 'JUnit 5 + Mockito', 'Cambiar la clave configurada actualiza al admin', 'RNF-06'],
  ['PU-S4', 'S6', 'Unitaria', 'Automática', 'JUnit 5 + Mockito', 'Si la clave no cambia, el admin no se modifica', 'RNF-06'],
  ['PU-06', 'S6', 'Unitaria', 'Automática', 'Vitest', 'authGuard: token válido, ausente, falsificado y servidor caído', 'RF-04'],
  ['PU-07', 'S6', 'Unitaria', 'Automática', 'Vitest', 'AuthService: login, errores 401/429/red y cierre de sesión', 'RF-01, RF-02'],
  ['PI-02', 'S6', 'Integración', 'Automática', 'Vitest', 'Login: formulario vacío, token, errores y render sin zone', 'RF-01, RF-02']
];

module.exports = { SEGMENTOS, CASOS };

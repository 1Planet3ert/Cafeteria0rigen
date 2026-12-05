const express = require('express');
const path = require('path');

const app = express();
const PUERTO = process.env.PORT || 3000;

app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Catálogo de Café Origen. Los precios y productos pertenecen a la propuesta original.
const productos = [
  { id: 1, nombre: 'Espresso Doble', categoria: 'Café caliente', precio: 2.75, descripcion: 'Extracción intensa con notas a cacao oscuro y nuez.', imagen: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?auto=format&fit=crop&w=700&q=85' },
  { id: 2, nombre: 'Flat White', categoria: 'Café caliente', precio: 3.80, descripcion: 'Doble ristretto con microespuma sedosa de leche entera.', imagen: 'https://images.unsplash.com/photo-1577968897966-3d4325b36b61?auto=format&fit=crop&w=700&q=85' },
  { id: 3, nombre: 'Cappuccino Vainilla', categoria: 'Café caliente', precio: 4.10, descripcion: 'Espresso clásico con jarabe natural de vainilla y espuma.', imagen: 'https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=700&q=85' },
  { id: 4, nombre: 'Cold Brew Naranja', categoria: 'Bebidas frías', precio: 4.50, descripcion: 'Infusión en frío de 18 horas con toque cítrico refrescante.', imagen: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=700&q=85' },
  { id: 5, nombre: 'Iced Caramel Latte', categoria: 'Bebidas frías', precio: 4.65, descripcion: 'Leche fría, hielo, espresso y caramelo artesanal.', imagen: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=700&q=85' },
  { id: 6, nombre: 'Matcha Latte Helado', categoria: 'Bebidas frías', precio: 4.90, descripcion: 'Matcha ceremonial batido con leche fría y hielo.', imagen: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=700&q=85' },
  { id: 7, nombre: 'Croissant de Almendras', categoria: 'Repostería', precio: 3.50, descripcion: 'Hojaldre horneado al día relleno de crema frangipane.', imagen: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=700&q=85' },
  { id: 8, nombre: 'Rol de Canela', categoria: 'Repostería', precio: 3.75, descripcion: 'Masa brioche esponjosa con glaseado suave de queso crema.', imagen: 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?auto=format&fit=crop&w=700&q=85' }
];

const mensajes = [];
const pedidos = [];

// API: catálogo completo.
app.get('/api/menu', (req, res) => res.json(productos));

// API: registro de pedido de demostración. No procesa pagos reales.
app.post('/api/pedidos', (req, res) => {
  const { items, nombre, modalidad } = req.body || {};
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Agrega al menos un producto antes de confirmar.' });
  }

  const pedidoItems = [];
  for (const item of items) {
    const producto = productos.find(p => p.id === Number(item.id));
    const cantidad = Number(item.cantidad);
    if (!producto || !Number.isInteger(cantidad) || cantidad < 1 || cantidad > 30) {
      return res.status(400).json({ error: 'Hay un producto o una cantidad no válida en el pedido.' });
    }
    pedidoItems.push({
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      cantidad,
      subtotal: Number((producto.precio * cantidad).toFixed(2))
    });
  }

  const total = Number(pedidoItems.reduce((s, p) => s + p.subtotal, 0).toFixed(2));
  const pedido = {
    numero: 'CO-' + String(Date.now()).slice(-7),
    nombre: typeof nombre === 'string' && nombre.trim() ? nombre.trim().slice(0, 80) : 'Cliente',
    modalidad: modalidad === 'mesa' ? 'Consumir en mesa' : 'Retirar en barra',
    items: pedidoItems,
    total,
    tipo: 'Demostración - sin cobro real',
    fecha: new Date().toISOString()
  };
  pedidos.push(pedido);
  console.log('Pedido de demostración:', pedido);
  return res.status(201).json({
    texto: '¡Pedido confirmado! Esta es una compra de demostración; no se realizó ningún cobro.',
    pedido
  });
});

// API: recepción y validación de mensajes.
app.post('/api/contacto', (req, res) => {
  const { nombre, correo, mensaje } = req.body || {};
  const correoValido = typeof correo === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim());
  if (typeof nombre !== 'string' || !nombre.trim() || !correoValido ||
      typeof mensaje !== 'string' || !mensaje.trim()) {
    return res.status(400).json({ error: 'Completa tu nombre, un correo válido y el mensaje.' });
  }
  const nuevoMensaje = {
    nombre: nombre.trim().slice(0, 80),
    correo: correo.trim().slice(0, 120),
    mensaje: mensaje.trim().slice(0, 2000),
    fecha: new Date().toISOString()
  };
  mensajes.push(nuevoMensaje);
  console.log('Nuevo mensaje de Café Origen:', nuevoMensaje);
  return res.status(201).json({ texto: `¡Gracias, ${nuevoMensaje.nombre}! Recibimos tu mensaje correctamente.` });
});

// Rutas de consulta útiles para probar la API durante la sustentación.
app.get('/api/pedidos', (req, res) => res.json(pedidos));
app.get('/api/mensajes', (req, res) => res.json(mensajes));

app.listen(PUERTO, () => {
  console.log(`Café Origen está listo en http://localhost:${PUERTO}`);
});

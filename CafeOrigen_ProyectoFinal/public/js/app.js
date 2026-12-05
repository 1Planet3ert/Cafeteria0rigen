// Funciones compartidas de Café Origen: navegación, carrito persistente, pedido de prueba y formulario.
(() => {
  const STORAGE_KEY = 'cafe_origen_carrito';
  const money = value => '$' + Number(value).toFixed(2);
  let carrito = [];
  try { carrito = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch (_) { carrito = []; }
  if (!Array.isArray(carrito)) carrito = [];

  // Menú adaptable para pantallas pequeñas.
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav-list');
  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      const abierto = nav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(abierto));
      menuToggle.textContent = abierto ? '✕ Cerrar' : '☰ Menú';
    });
  }

  // El panel del carrito se comparte en todas las páginas.
  const mount = document.getElementById('cart-mount');
  if (mount) {
    mount.innerHTML = `
      <div class="drawer-overlay" id="cartOverlay" aria-hidden="true">
        <aside class="drawer" role="dialog" aria-modal="true" aria-labelledby="cartTitle">
          <div class="drawer-header"><h2 id="cartTitle">Tu pedido</h2><button class="close-btn" type="button" id="closeCart" aria-label="Cerrar">×</button></div>
          <div class="cart-items" id="cartItems"></div>
          <div class="drawer-footer">
            <div class="total-row"><span>Total</span><span id="cartTotal">$0.00</span></div>
            <div class="checkout-fields">
              <input id="checkoutName" type="text" maxlength="80" placeholder="Tu nombre (opcional)" aria-label="Tu nombre">
              <select id="checkoutMode" aria-label="Modalidad del pedido"><option value="barra">Retirar en barra</option><option value="mesa">Consumir en mesa</option></select>
            </div>
            <button class="checkout-btn" type="button" id="checkoutBtn" disabled>Confirmar pedido</button>
            <p class="demo-note">Compra de demostración: no se cobra dinero real.</p><p class="order-result" id="orderResult" aria-live="polite"></p>
          </div>
        </aside>
      </div>`;
  }

  const overlay = document.getElementById('cartOverlay');
  const itemsEl = document.getElementById('cartItems');
  const totalEl = document.getElementById('cartTotal');
  const checkoutBtn = document.getElementById('checkoutBtn');
  const orderResult = document.getElementById('orderResult');
  const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(carrito));
  const count = () => carrito.reduce((sum, item) => sum + item.cantidad, 0);
  const total = () => carrito.reduce((sum, item) => sum + item.precio * item.cantidad, 0);

  function renderCart() {
    document.querySelectorAll('[data-cart-count]').forEach(el => el.textContent = count());
    if (!itemsEl) return;
    totalEl.textContent = money(total());
    checkoutBtn.disabled = carrito.length === 0;
    if (!carrito.length) {
      itemsEl.innerHTML = '<p class="status">Tu pedido está vacío. Explora el menú para agregar algo rico.</p>';
    } else {
      itemsEl.innerHTML = carrito.map(item => `
        <div class="cart-line">
          <div class="cart-line-info"><strong>${escapeHtml(item.nombre)}</strong><small>${money(item.precio)} c/u · Subtotal: ${money(item.precio * item.cantidad)}</small><br>
          <button class="remove-btn" type="button" data-remove="${item.id}">Quitar</button></div>
          <div class="qty-controls"><button class="qty-btn" type="button" data-qty="${item.id}" data-delta="-1" aria-label="Restar">−</button><strong>${item.cantidad}</strong><button class="qty-btn" type="button" data-qty="${item.id}" data-delta="1" aria-label="Sumar">+</button></div>
        </div>`).join('');
    }
  }
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  }
  function add(producto) {
    const existente = carrito.find(item => item.id === Number(producto.id));
    if (existente) existente.cantidad += 1;
    else carrito.push({ id:Number(producto.id), nombre:producto.nombre, precio:Number(producto.precio), imagen:producto.imagen, cantidad:1 });
    save(); renderCart();
    const result = document.getElementById('orderResult');
    if (result) result.textContent = '';
  }
  window.CafeOrigen = { agregar: add, actualizar: renderCart };

  document.querySelectorAll('[data-open-cart]').forEach(btn => btn.addEventListener('click', () => {
    if (overlay) { overlay.classList.add('open'); overlay.setAttribute('aria-hidden','false'); renderCart(); }
  }));
  const close = () => { if (overlay) { overlay.classList.remove('open'); overlay.setAttribute('aria-hidden','true'); } };
  document.getElementById('closeCart')?.addEventListener('click', close);
  overlay?.addEventListener('click', event => { if (event.target === overlay) close(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });

  itemsEl?.addEventListener('click', event => {
    const qtyButton = event.target.closest('[data-qty]');
    const removeButton = event.target.closest('[data-remove]');
    if (qtyButton) {
      const id = Number(qtyButton.dataset.qty);
      const item = carrito.find(producto => producto.id === id);
      if (item) item.cantidad += Number(qtyButton.dataset.delta);
      carrito = carrito.filter(producto => producto.cantidad > 0);
      save(); renderCart();
    }
    if (removeButton) {
      carrito = carrito.filter(producto => producto.id !== Number(removeButton.dataset.remove));
      save(); renderCart();
    }
  });

  checkoutBtn?.addEventListener('click', async () => {
    if (!carrito.length) return;
    checkoutBtn.disabled = true;
    checkoutBtn.textContent = 'Procesando...';
    orderResult.textContent = '';
    try {
      const response = await fetch('/api/pedidos', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({
          nombre:document.getElementById('checkoutName').value.trim(),
          modalidad:document.getElementById('checkoutMode').value,
          items:carrito.map(item => ({id:item.id,cantidad:item.cantidad}))
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudo confirmar el pedido.');
      orderResult.textContent = `${data.texto} Número: ${data.pedido.numero}. Total: ${money(data.pedido.total)}.`;
      carrito = []; save(); renderCart();
    } catch (error) {
      orderResult.textContent = error.message;
    } finally {
      checkoutBtn.disabled = carrito.length === 0;
      checkoutBtn.textContent = 'Confirmar pedido';
    }
  });

  // Formulario de contacto con envío fetch hacia Express.
  const form = document.getElementById('formContacto');
  if (form) {
    const respuesta = document.getElementById('respuesta');
    const telefonoWrap = document.getElementById('campoTelefono');
    const telefono = document.getElementById('telefono');
    const updatePhone = () => {
      const selected = form.querySelector('input[name="preferencia"]:checked');
      const show = selected && selected.value === 'Teléfono';
      telefonoWrap.hidden = !show;
      telefono.required = Boolean(show);
      if (!show) telefono.value = '';
    };
    form.querySelectorAll('input[name="preferencia"]').forEach(input => input.addEventListener('change', updatePhone));
    updatePhone();
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const nombre = document.getElementById('nombre').value.trim();
      const correo = document.getElementById('correo').value.trim();
      const asunto = document.getElementById('asunto').value;
      const mensaje = document.getElementById('mensaje').value.trim();
      const preferencia = form.querySelector('input[name="preferencia"]:checked')?.value || 'Correo';
      if (!nombre || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) || !mensaje || (preferencia === 'Teléfono' && !telefono.value.trim())) {
        respuesta.textContent = 'Revisa los campos e introduce un correo válido. Si elegiste teléfono, escribe tu número.';
        respuesta.className = 'form-message error'; return;
      }
      const button = document.getElementById('btnEnviar');
      button.disabled = true; button.textContent = 'Enviando...';
      respuesta.textContent = 'Enviando tu mensaje...'; respuesta.className = '';
      const contenido = `Asunto: ${asunto}\nPreferencia de respuesta: ${preferencia}${preferencia === 'Teléfono' ? '\nTeléfono: ' + telefono.value.trim() : ''}\nMensaje: ${mensaje}`;
      try {
        const response = await fetch('/api/contacto', {
          method:'POST', headers:{'Content-Type':'application/json'},
          body:JSON.stringify({nombre,correo,mensaje:contenido})
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'No se pudo enviar el mensaje.');
        respuesta.textContent = data.texto;
        respuesta.className = 'form-message success';
        form.reset(); updatePhone();
      } catch (error) {
        respuesta.textContent = error.message;
        respuesta.className = 'form-message error';
      } finally {
        button.disabled = false; button.textContent = 'Enviar mensaje';
      }
    });
  }

  // Canvas: distintivo dibujado con JavaScript, inspirado en el café.
  const canvas = document.getElementById('canvasOrigen');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#f1e7dc'; ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.fillStyle = '#4a2c18'; ctx.beginPath(); ctx.arc(170,67,42,0,Math.PI*2); ctx.fill();
      ctx.fillStyle = '#faf6f1'; ctx.beginPath(); ctx.arc(170,67,31,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle = '#c87d4b'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(170,67,21,0,Math.PI*2); ctx.stroke();
      ctx.fillStyle = '#4a2c18'; ctx.textAlign = 'center'; ctx.font = 'bold 17px Georgia'; ctx.fillText('CAFÉ ORIGEN',170,137);
      ctx.font = '11px Arial'; ctx.fillStyle = '#7a685d'; ctx.fillText('UNA PAUSA CON SABOR',170,20);
    }
  }

  renderCart();
})();

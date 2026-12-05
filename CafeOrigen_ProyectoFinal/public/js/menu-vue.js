// Vue 3 administra la búsqueda, categorías y catálogo cargado desde Express.
const { createApp } = Vue;

createApp({
  data() {
    return {
      productos: [],
      busqueda: '',
      categoria: 'Todos',
      cargando: true,
      error: ''
    };
  },
  computed: {
    categorias() {
      return ['Todos', ...new Set(this.productos.map(producto => producto.categoria))];
    },
    filtrados() {
      const texto = this.busqueda.trim().toLocaleLowerCase('es');
      return this.productos.filter(producto => {
        const coincideTexto = producto.nombre.toLocaleLowerCase('es').includes(texto) ||
          producto.descripcion.toLocaleLowerCase('es').includes(texto);
        const coincideCategoria = this.categoria === 'Todos' || producto.categoria === this.categoria;
        return coincideTexto && coincideCategoria;
      });
    }
  },
  methods: {
    agregar(producto) {
      if (window.CafeOrigen) window.CafeOrigen.agregar(producto);
    },
    async cargarProductos() {
      try {
        const response = await fetch('/api/menu');
        if (!response.ok) throw new Error('No se pudo obtener el menú.');
        this.productos = await response.json();
      } catch (error) {
        this.error = 'No se pudo cargar el menú. Comprueba que el servidor esté encendido.';
        console.error(error);
      } finally {
        this.cargando = false;
      }
    }
  },
  mounted() { this.cargarProductos(); }
}).mount('#app-menu');

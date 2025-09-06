const grid = document.querySelector('.grid');

const Carrito = {
    productos: JSON.parse(localStorage.getItem('carrito')) || [],
    descuentoProximo: false,
    ultimoProducto: null,
    descuentoUsado: false,
    maxItems: 3,

    agregar(producto) {
        if (this.productos.length >= this.maxItems) {
            Swal.fire({
                icon: 'warning',
                title: 'Carrito lleno',
                text: `Solo podés agregar hasta ${this.maxItems} productos.`,
            });
            return;
        }

        if (this.descuentoProximo && !this.descuentoUsado) {
            const productoConDescuento = {...producto};
            productoConDescuento.precio = producto.precio / 2;
            productoConDescuento.descuento = {
                porcentaje: 50,
                aplicadoPor: this.ultimoProducto
            };

            this.productos.push(productoConDescuento);
            this.guardar();
            this.mostrar();

            Swal.fire({
                icon: 'success',
                title: '¡Producto agregado con descuento!',
                html: `${productoConDescuento.nombre} se agregó con 50% de descuento.<br><small>Descuento aplicado por: ${productoConDescuento.descuento.aplicadoPor}</small>`,
                showConfirmButton: true
            });

            this.descuentoProximo = false;
            this.ultimoProducto = null;
            this.descuentoUsado = true;

        } else {
            this.productos.push({...producto});
            this.guardar();
            this.mostrar();

            Swal.fire({
                icon: 'success',
                title: '¡Producto agregado!',
                text: `${producto.nombre} se agregó al carrito.`,
                showConfirmButton: false,
                timer: 1500
            }).then(() => {
                if (!this.ultimoProducto && !this.descuentoUsado) {
                    this.ultimoProducto = producto.nombre;
                    Swal.fire({
                        icon: 'info',
                        title: `Notamos que te interesó "${producto.nombre}"`,
                        text: 'Recibiste un 50% de descuento aplicable al próximo producto que añadas a tu carrito de compras.',
                        showConfirmButton: true
                    }).then(() => {
                        this.descuentoProximo = true;
                    });
                }
            });
        }
    },

    eliminar(index) {
        const eliminado = this.productos.splice(index, 1)[0];

        if (eliminado.descuento) {
            this.descuentoProximo = true;
            this.ultimoProducto = eliminado.descuento.aplicadoPor;
            this.descuentoUsado = false;
        }

        this.guardar();
        this.mostrar();
    },

    vaciar() {
        this.productos = [];
        this.guardar();
        this.mostrar();
        this.descuentoProximo = false;
        this.ultimoProducto = null;
        this.descuentoUsado = false;
    },

    calcularTotal() {
        return this.productos.reduce((acc, p) => acc + p.precio, 0);
    },

    guardar() {
        localStorage.setItem('carrito', JSON.stringify(this.productos));
    },

    mostrar() {
        renderLista(document.querySelector('.carrito-lista'));
        renderLista(document.querySelector('.carrito-lista-modal'));
    }
};


function renderLista(lista) {
    if (!lista) return;
    lista.innerHTML = '';

    Carrito.productos.forEach((prod, index) => {
        const li = document.createElement('li');
        let texto = `${prod.nombre} - $${prod.precio.toFixed(2)} USD`;
        if (prod.descuento) {
            texto += ` (50% descuento por: ${prod.descuento.aplicadoPor})`;
            li.style.color = 'yellow';
            li.style.fontWeight = 'bold';
        }
        li.innerHTML = `
            ${texto}
            <button class="eliminar" data-index="${index}">Eliminar</button>
        `;
        lista.appendChild(li);
    });

    if (Carrito.productos.length > 0) {
        const liTotal = document.createElement('li');
        liTotal.innerHTML = `<strong>Total: $${Carrito.calcularTotal().toFixed(2)} USD</strong>`;
        lista.appendChild(liTotal);

        if (lista.classList.contains('carrito-lista-modal')) {
            const checkoutBtn = document.createElement('button');
            checkoutBtn.textContent = "Finalizar Compra 🛒";
            checkoutBtn.classList.add('checkout');
            lista.appendChild(checkoutBtn);

            checkoutBtn.addEventListener('click', () => {
                abrirPago();
            });
        }
    }

    lista.querySelectorAll('.eliminar').forEach(btn => {
        btn.addEventListener('click', e => {
            const i = e.target.dataset.index;
            Carrito.eliminar(i);
        });
    });
}

async function cargarProductos() {
    try {
        const resp = await fetch("../javascript/productos.json");
        if (!resp.ok) throw new Error("Error al cargar productos");

        const productos = await resp.json();

        productos.forEach((producto, index) => {
            const card = document.createElement('div');
            card.classList.add('card');
            if (index === 0) card.classList.add('grande');

            card.innerHTML = `
                <img src="${producto.imagen}" alt="${producto.nombre}">
                <h2>${producto.nombre}</h2>
                <p>$${producto.precio} USD</p>
                <button class="agregar">Agregar al carrito</button>
            `;

            grid.appendChild(card);

            const btn = card.querySelector('.agregar');
            btn.addEventListener('click', () => {
                Carrito.agregar({...producto});
                ejemplosMapFilter(); 
            });

            if (index === 0) btn.style.padding = "15px 30px";
        });

    } catch (error) {
        console.error(error);
        Swal.fire({
            icon: 'error',
            title: 'Oops...',
            text: 'No se pudieron cargar los productos. :('
        });
    }
}

cargarProductos();

const modal = document.getElementById("modalCarrito");
const btnAbrir = document.getElementById("abrirCarrito");
const spanCerrar = document.querySelector(".cerrar");
const btnVaciar = document.getElementById("vaciarCarrito");

btnAbrir.onclick = () => {
    modal.style.display = "block";
    Carrito.mostrar();
};

spanCerrar.onclick = () => {
    modal.style.display = "none";
};

window.onclick = e => {
    if (e.target == modal) modal.style.display = "none";
};

btnVaciar.onclick = () => {
    Carrito.vaciar();
};

setTimeout(() => {
    Swal.fire({
        icon: 'info',
        title: 'Bienvenido a South!',
        text: `Lleva hasta ${Carrito.maxItems} productos. Solo un producto con 50% de descuento por compra.`,
        showConfirmButton: true,
    });
}, 2000);


const modalPago = document.getElementById("modalPago");
const btnCerrarPago = document.getElementById("cerrarPago");

function abrirPago() {
    modalPago.style.display = "block";
}

btnCerrarPago.onclick = () => {
    modalPago.style.display = "none";
};

window.onclick = e => {
    if (e.target == modalPago) modalPago.style.display = "none";
};

const formPago = document.getElementById("formPago");
formPago.addEventListener("submit", e => {
    e.preventDefault();

    const nombre = document.getElementById("nombre").value.trim();
    const tarjeta = document.getElementById("tarjeta").value.trim();
    const fecha = document.getElementById("fecha").value.trim();
    const cvv = document.getElementById("cvv").value.trim();

    if (!nombre || !tarjeta || !fecha || !cvv) {
        Swal.fire("Error", "Todos los campos son obligatorios.", "error");
        return;
    }

    else if (!/^\d{16}$/.test(tarjeta)) {
        Swal.fire("Error", "Número de tarjeta inválido.", "error");
        return;
    }

    else if (!/^\d{2}\/\d{2}$/.test(fecha)) {
        Swal.fire("Error", "Formato de fecha inválido. Usa MM/AA.", "error");
        return;
    }

    else if (!/^\d{3}$/.test(cvv)) {
        Swal.fire("Error", "CVV inválido.", "error");
        return;
    }

    Swal.fire({
        icon: "success",
        title: "Pago exitoso",
        text: `Gracias ${nombre}, tu compra de $${Carrito.calcularTotal().toFixed(2)} USD se ha realizado correctamente.`,
    });

    Carrito.vaciar();
    modalPago.style.display = "none";
});

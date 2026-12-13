
let products = [];
let cart = {};
let checkingOut = false;

const get = id => document.getElementById(id);

const money = value =>
    "₹" + value.toLocaleString("en-IN");

async function loadProducts() {
    const response = await fetch("/api/products");

    if (!response.ok) {
        throw new Error("Unable to load products");
    }

    products = await response.json();
    renderProducts();
    renderCart();
}

function renderProducts() {
    const search = get("search").value.toLowerCase();
    const category = get("category").value;

    const filtered = products.filter(product =>
        product.name.toLowerCase().includes(search) &&
        (
            category === "All" ||
            product.category === category
        )
    );

    get("product-list").innerHTML = filtered.map(product => `
        <article class="product-card">

            <div class="product-image">
                ${product.icon}
            </div>

            <div class="product-info">

                <span class="category">
                    ${product.category}
                </span>

                <h3>${product.name}</h3>

                <p class="description">
                    ${product.description}
                </p>

                <div class="price">
                    ${money(product.price)}
                </div>

                <p class="stock">
                    ${product.stock > 0
                        ? product.stock + " items in stock"
                        : "Out of stock"}
                </p>

                <button
                    class="btn"
                    onclick="addToCart(${product.id})"
                    ${product.stock === 0 || checkingOut
                        ? "disabled"
                        : ""}
                >
                    Add to Cart
                </button>

            </div>

        </article>
    `).join("") || '<p class="empty">No products found.</p>';
}

function addToCart(id) {
    if (checkingOut) return;

    const product = products.find(p => p.id === id);

    if (!product) return;

    const quantity = cart[id] || 0;

    if (quantity >= product.stock) {
        showMessage("Maximum available stock reached.", false);
        return;
    }

    cart[id] = quantity + 1;
    renderCart();
}

function changeQuantity(id, change) {
    if (checkingOut) return;

    const product = products.find(p => p.id === id);

    if (!product) return;

    const next = (cart[id] || 0) + change;

    if (next <= 0) {
        delete cart[id];
    } else if (next <= product.stock) {
        cart[id] = next;
    } else {
        showMessage("Insufficient stock.", false);
    }

    renderCart();
}

function removeFromCart(id) {
    if (checkingOut) return;

    delete cart[id];
    renderCart();
}

function renderCart() {
    let total = 0;
    let count = 0;
    let html = "";

    Object.entries(cart).forEach(([id, quantity]) => {

        const product = products.find(
            p => p.id === Number(id)
        );

        if (!product) return;

        const subtotal = product.price * quantity;

        total += subtotal;
        count += quantity;

        html += `
            <div class="cart-item">

                <span style="font-size:32px">
                    ${product.icon}
                </span>

                <div class="cart-item-info">
                    <strong>${product.name}</strong>
                    <p>${money(product.price)} each</p>
                </div>

                <div class="quantity-controls">
                    <button onclick="changeQuantity(${id}, -1)"
                        ${checkingOut ? "disabled" : ""}>
                        −
                    </button>

                    <span>${quantity}</span>

                    <button onclick="changeQuantity(${id}, 1)"
                        ${checkingOut ? "disabled" : ""}>
                        +
                    </button>
                </div>

                <strong>${money(subtotal)}</strong>

                <button
                    class="remove-btn"
                    onclick="removeFromCart(${id})"
                    ${checkingOut ? "disabled" : ""}
                >
                    Remove
                </button>

            </div>
        `;
    });

    get("cart-items").innerHTML =
        html || '<p class="empty">Your cart is empty.</p>';

    get("cart-count").textContent = count;
    get("total-price").textContent = money(total);
    get("checkout-btn").disabled = count === 0 || checkingOut;
}

function showMessage(message, success) {
    get("message").textContent = message;
    get("message").style.color =
        success ? "#15803d" : "#dc2626";
}

async function checkout() {
    if (checkingOut) return;

    const customerName = get("customer-name").value.trim();

    if (!customerName) {
        showMessage("Please enter your name.", false);
        return;
    }

    const items = Object.entries(cart).map(
        ([id, quantity]) => ({
            productId: Number(id),
            quantity
        })
    );

    if (!items.length) {
        showMessage("Your cart is empty.", false);
        return;
    }

    checkingOut = true;
    renderCart();
    renderProducts();

    try {
        const response = await fetch("/api/orders", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                customerName,
                items
            })
        });

        const result = await response.json();

        if (!response.ok) {
            showMessage(result.message, false);
            return;
        }

        cart = {};

        get("customer-name").value = "";

        showMessage(
            `Order confirmed! Order ID: ${result.id}`,
            true
        );

        try {
            await Promise.all([
                loadProducts(),
                loadOrders()
            ]);
        } catch {
            showMessage(
                `Order ${result.id} confirmed. Refresh to update the page.`,
                true
            );
        }

    } catch {
        showMessage(
            "Unable to confirm order status. Check order history before retrying.",
            false
        );
    } finally {
        checkingOut = false;
        renderCart();
        renderProducts();
    }
}

async function loadOrders() {
    const response = await fetch("/api/orders");

    if (!response.ok) {
        throw new Error("Unable to load orders");
    }

    const orders = await response.json();
    const list = get("order-list");

    list.replaceChildren();

    if (!orders.length) {
        list.textContent = "No orders placed yet.";
        return;
    }

    orders.slice().reverse().forEach(order => {

        const card = document.createElement("article");
        card.className = "order-card";

        const heading = document.createElement("h3");
        heading.textContent = order.id;
        card.appendChild(heading);

        const details = [
            `Customer: ${order.customerName}`,
            `Products: ${order.items.map(
                item => `${item.name} × ${item.quantity}`
            ).join(", ")}`,
            `Total: ${money(order.total)}`,
            `Date: ${new Date(order.date).toLocaleString()}`,
            `Status: ${order.status}`
        ];

        details.forEach(detail => {
            const paragraph = document.createElement("p");
            paragraph.textContent = detail;
            card.appendChild(paragraph);
        });

        list.appendChild(card);
    });
}

get("search").addEventListener("input", renderProducts);

get("category").addEventListener("change", renderProducts);

get("checkout-btn").addEventListener("click", checkout);

Promise.all([loadProducts(), loadOrders()]).catch(() => {
    showMessage("Unable to load application data.", false);
});

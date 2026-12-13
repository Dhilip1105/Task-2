
const express = require("express");
const path = require("path");
const { randomUUID } = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const products = [
    {
        id: 1,
        name: "Wireless Headphones",
        category: "Audio",
        price: 1499,
        stock: 20,
        icon: "🎧",
        description: "Premium wireless sound experience"
    },
    {
        id: 2,
        name: "Smart Watch",
        category: "Wearables",
        price: 2499,
        stock: 15,
        icon: "⌚",
        description: "Track your everyday activities"
    },
    {
        id: 3,
        name: "Bluetooth Speaker",
        category: "Audio",
        price: 999,
        stock: 25,
        icon: "🔊",
        description: "Portable speaker with powerful bass"
    },
    {
        id: 4,
        name: "Gaming Mouse",
        category: "Accessories",
        price: 799,
        stock: 30,
        icon: "🖱️",
        description: "High precision gaming mouse"
    },
    {
        id: 5,
        name: "Mechanical Keyboard",
        category: "Accessories",
        price: 1999,
        stock: 12,
        icon: "⌨️",
        description: "Mechanical keyboard with RGB lighting"
    },
    {
        id: 6,
        name: "Wireless Earbuds",
        category: "Audio",
        price: 1299,
        stock: 18,
        icon: "🎵",
        description: "Compact earbuds with clear sound"
    }
];

const orders = [];

// Get all products
app.get("/api/products", (req, res) => {
    res.json(products);
});

// Get individual product
app.get("/api/products/:id", (req, res) => {
    const product = products.find(
        p => p.id === Number(req.params.id)
    );

    if (!product) {
        return res.status(404).json({
            message: "Product not found"
        });
    }

    res.json(product);
});

// Get order history
app.get("/api/orders", (req, res) => {
    res.json(orders);
});

// Create an order
app.post("/api/orders", (req, res) => {
    const { customerName, items } = req.body || {};

    if (
        typeof customerName !== "string" ||
        !customerName.trim() ||
        !Array.isArray(items) ||
        items.length === 0
    ) {
        return res.status(400).json({
            message: "Invalid order details"
        });
    }

    const orderItems = [];
    const quantities = new Map();
    let total = 0;

    for (const item of items) {
        if (
            !item ||
            !Number.isInteger(item.productId) ||
            !Number.isInteger(item.quantity) ||
            item.quantity <= 0
        ) {
            return res.status(400).json({
                message: "Invalid product or quantity"
            });
        }

        quantities.set(
            item.productId,
            (quantities.get(item.productId) || 0) +
            item.quantity
        );
    }

    for (const [productId, quantity] of quantities) {

        const product = products.find(
            p => p.id === productId
        );

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        if (quantity > product.stock) {
            return res.status(400).json({
                message: `Insufficient stock for ${product.name}`
            });
        }

        const subtotal = product.price * quantity;

        total += subtotal;

        orderItems.push({
            productId: product.id,
            name: product.name,
            price: product.price,
            quantity,
            subtotal
        });
    }

    orderItems.forEach(item => {
        const product = products.find(
            p => p.id === item.productId
        );

        product.stock -= item.quantity;
    });

    const order = {
        id: "SK-" + randomUUID().slice(0, 8).toUpperCase(),
        customerName: customerName.trim(),
        items: orderItems,
        total,
        status: "Confirmed",
        date: new Date().toISOString()
    };

    orders.push(order);

    res.status(201).json(order);
});

// Health check for Jenkins
app.get("/health", (req, res) => {
    res.status(200).json({
        status: "healthy"
    });
});

if (require.main === module) {
    app.listen(PORT, "0.0.0.0", () => {
        console.log(`ShopKart running on port ${PORT}`);
    });
}

module.exports = app;

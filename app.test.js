
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const app = require("./app");

let server;
let baseURL;
let orderId;

before(async () => {
    await new Promise(resolve => {
        server = app.listen(0, "127.0.0.1", resolve);
    });

    baseURL = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
    await new Promise(resolve => server.close(resolve));
});

async function createOrder(data) {
    return fetch(`${baseURL}/api/orders`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });
}

// Test 1: Homepage
test("Homepage loads successfully", async () => {
    const response = await fetch(baseURL);

    assert.equal(response.status, 200);

    const html = await response.text();
    assert.ok(html.includes("ShopKart"));
});

// Test 2: Application health
test("Health endpoint works correctly", async () => {
    const response = await fetch(`${baseURL}/health`);

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
        status: "healthy"
    });
});

// Test 3: Product listing
test("Product API returns six products", async () => {
    const response = await fetch(`${baseURL}/api/products`);
    const products = await response.json();

    assert.equal(response.status, 200);
    assert.equal(products.length, 6);
});

// Test 4: Individual product
test("Individual product details are available", async () => {
    const response = await fetch(`${baseURL}/api/products/1`);
    const product = await response.json();

    assert.equal(response.status, 200);
    assert.equal(product.name, "Wireless Headphones");
    assert.equal(product.price, 1499);
});

// Test 5: Invalid product
test("Invalid product returns 404", async () => {
    const response = await fetch(`${baseURL}/api/products/999`);

    assert.equal(response.status, 404);
});

// Test 6: Successful order
test("Order is created successfully", async () => {
    const response = await createOrder({
        customerName: "Test Customer",
        items: [
            { productId: 1, quantity: 2 }
        ]
    });

    const order = await response.json();

    assert.equal(response.status, 201);
    assert.equal(order.status, "Confirmed");
    assert.ok(order.id);

    orderId = order.id;
});

// Test 7: Total price calculation
test("Order total is calculated correctly", async () => {
    const response = await createOrder({
        customerName: "Test Customer",
        items: [
            { productId: 2, quantity: 2 },
            { productId: 3, quantity: 1 }
        ]
    });

    const order = await response.json();

    assert.equal(response.status, 201);
    assert.equal(order.total, 5997);
});

// Test 8: Stock reduction
test("Stock quantity decreases after ordering", async () => {
    const response = await fetch(`${baseURL}/api/products/1`);
    const product = await response.json();

    assert.equal(product.stock, 18);
});

// Test 9: Insufficient stock
test("Order exceeding stock is rejected", async () => {
    const response = await createOrder({
        customerName: "Test Customer",
        items: [
            { productId: 1, quantity: 999 }
        ]
    });

    assert.equal(response.status, 400);
});

// Test 10: Empty cart
test("Order with empty cart is rejected", async () => {
    const response = await createOrder({
        customerName: "Test Customer",
        items: []
    });

    assert.equal(response.status, 400);
});

// Test 11: Invalid quantity
test("Negative product quantity is rejected", async () => {
    const response = await createOrder({
        customerName: "Test Customer",
        items: [
            { productId: 1, quantity: -1 }
        ]
    });

    assert.equal(response.status, 400);
});

// Test 12: Order history
test("Order history contains confirmed orders", async () => {
    const response = await fetch(`${baseURL}/api/orders`);
    const orders = await response.json();

    assert.equal(response.status, 200);
    assert.equal(orders.length, 2);
    assert.ok(orders.some(order => order.id === orderId));
});

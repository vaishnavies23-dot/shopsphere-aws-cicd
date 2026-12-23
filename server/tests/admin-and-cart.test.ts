import request from "supertest";
import jwt from "jsonwebtoken";

// A fake database, so these tests run without MySQL
jest.mock("../src/config/database", () => ({
  prisma: {
    product: { findUnique: jest.fn(), create: jest.fn(), update: jest.fn(), delete: jest.fn() },
    orderItem: { count: jest.fn() },
    cartItem: { findFirst: jest.fn(), update: jest.fn(), deleteMany: jest.fn() },
    $transaction: jest.fn()
  }
}));

import app from "../src/app";
import { prisma } from "../src/config/database";

const db = prisma as any;
process.env.JWT_SECRET = "test-secret";

const tokenFor = (role: string) => `Bearer ${jwt.sign({ id: 1, role }, "test-secret")}`;
const admin = tokenFor("ADMIN");
const customer = tokenFor("CUSTOMER");
const mouse = { name: "Mouse", description: "Wireless", price: 799, stock: 10 };

beforeEach(() => jest.clearAllMocks());

describe("Admin product management", () => {
  test("a customer cannot add, edit or delete products", async () => {
    const add = await request(app).post("/api/products").set("Authorization", customer).send(mouse);
    const edit = await request(app).put("/api/products/1").set("Authorization", customer).send(mouse);
    const remove = await request(app).delete("/api/products/1").set("Authorization", customer);
    expect([add.status, edit.status, remove.status]).toEqual([403, 403, 403]);
    expect(db.product.update).not.toHaveBeenCalled();
    expect(db.$transaction).not.toHaveBeenCalled();
  });

  test("an admin can edit a product", async () => {
    db.product.findUnique.mockResolvedValue({ id: 1 });
    db.product.update.mockResolvedValue({ id: 1, ...mouse });
    const response = await request(app).put("/api/products/1").set("Authorization", admin).send(mouse);
    expect(response.status).toBe(200);
    expect(response.body.stock).toBe(10);
  });

  test("wrong product data is rejected", async () => {
    for (const bad of [{ price: 0 }, { stock: -1 }, { stock: 1.5 }, { stock: "" }, { name: "" }]) {
      const response = await request(app).put("/api/products/1").set("Authorization", admin)
        .send({ ...mouse, ...bad });
      expect(response.status).toBe(400);
    }
    expect(db.product.update).not.toHaveBeenCalled();
  });

  test("a product nobody ordered can be deleted", async () => {
    db.product.findUnique.mockResolvedValue({ id: 1 });
    db.orderItem.count.mockResolvedValue(0);
    const response = await request(app).delete("/api/products/1").set("Authorization", admin);
    expect(response.status).toBe(200);
    expect(db.$transaction).toHaveBeenCalledTimes(1);
  });

  test("a product in past orders is not deleted", async () => {
    db.product.findUnique.mockResolvedValue({ id: 1 });
    db.orderItem.count.mockResolvedValue(2);
    const response = await request(app).delete("/api/products/1").set("Authorization", admin);
    expect(response.status).toBe(409);
    expect(db.$transaction).not.toHaveBeenCalled();
  });
});

describe("Cart quantity", () => {
  const change = (quantity: number) =>
    request(app).put("/api/cart/5").set("Authorization", customer).send({ quantity });

  test("quantity can be reduced", async () => {
    db.cartItem.findFirst.mockResolvedValue({ id: 5, quantity: 3, product: { stock: 10 } });
    const response = await change(2);
    expect(response.status).toBe(200);
    expect(db.cartItem.update).toHaveBeenCalledWith({ where: { id: 5 }, data: { quantity: 2 } });
  });

  test("quantity cannot be 0 or more than the stock", async () => {
    db.cartItem.findFirst.mockResolvedValue({ id: 5, quantity: 3, product: { stock: 10 } });
    expect((await change(0)).status).toBe(400);
    expect((await change(11)).status).toBe(400);
    expect(db.cartItem.update).not.toHaveBeenCalled();
  });

  test("another user's cart item is not found", async () => {
    db.cartItem.findFirst.mockResolvedValue(null);
    expect((await change(2)).status).toBe(404);
  });
});

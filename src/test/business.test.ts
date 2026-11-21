import { describe, expect, it } from "vitest";
import { initialTransactions, sampleSale, salesAfterConfirmation } from "@/lib/business";
describe("BoloBiz sample sale", () => {
  it("starts with the requested ₹2,450 sales and adds the confirmed ₹750", () => {
    expect(salesAfterConfirmation(2450, 750)).toBe(3200);
  });
  it("records five chicken biryani orders for ₹750", () => {
    expect(sampleSale).toEqual({ item: "Chicken Biryani", quantity: 5, total: 750 });
  });
  it("includes the requested ₹200 customer payment example", () => {
    expect(initialTransactions.find((t) => t.customer === "Ramesh Kumar")?.total).toBe(200);
  });
});

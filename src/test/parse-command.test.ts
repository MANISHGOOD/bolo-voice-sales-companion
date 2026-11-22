import { describe, expect, it } from "vitest";
import { parseCommand } from "@/lib/business";
describe("parseCommand", () => {
  it("reads a sale", () => {
    expect(parseCommand("Aaj 5 biryani orders mile, total 750 rupees.")).toEqual({ kind: "sale", item: "Biryani", quantity: 5, total: 750 });
  });
  it("reads a credit", () => {
    expect(parseCommand("Ramesh ne 200 rupaye udhaar liye.")).toEqual({ kind: "credit", customer: "Ramesh", amount: 200 });
  });
  it("reads a payment", () => {
    expect(parseCommand("Ramesh paid 200 rupees.")).toEqual({ kind: "payment", customer: "Ramesh", amount: 200 });
  });
  it("reads a profit question", () => {
    expect(parseCommand("Aaj kitna profit hua?").kind).toBe("profit");
  });
});

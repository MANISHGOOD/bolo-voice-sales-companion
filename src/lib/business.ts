export type Transaction = {
  id: string;
  item: string;
  customer: string;
  quantity: number;
  total: number;
  time: string;
  type: "sale" | "payment";
  paid: boolean;
};
export const initialTransactions: Transaction[] = [
  {
    id: "1",
    item: "Chicken Biryani",
    customer: "Priya Sharma",
    quantity: 3,
    total: 450,
    time: "12:30 PM",
    type: "sale",
    paid: true,
  },
  {
    id: "2",
    item: "Customer payment",
    customer: "Ramesh Kumar",
    quantity: 1,
    total: 200,
    time: "11:45 AM",
    type: "payment",
    paid: true,
  },
  {
    id: "3",
    item: "Veg Meals",
    customer: "Anjali Reddy",
    quantity: 2,
    total: 240,
    time: "11:20 AM",
    type: "sale",
    paid: false,
  },
];
export const sampleSale = { item: "Chicken Biryani", quantity: 5, total: 750 };
export function salesAfterConfirmation(current: number, amount: number) {
  return current + amount;
}
export const money = (value: number) => `₹${value.toLocaleString("en-IN")}`;

export type ParsedCommand =
  | { kind: "sale"; item: string; quantity: number; total: number }
  | { kind: "credit"; customer: string; amount: number }
  | { kind: "payment"; customer: string; amount: number }
  | { kind: "profit" }
  | { kind: "unknown" };

const toNumber = (s: string) => Number(s.replace(/,/g, ""));
const titleCase = (s: string) => s.replace(/\b\w/g, (c) => c.toUpperCase());

export function parseCommand(raw: string): ParsedCommand {
  const text = raw.trim();
  const lower = text.toLowerCase();
  const nums = [...lower.matchAll(/\d[\d,]*/g)].map((m) => toNumber(m[0]));
  if (/profit|performance|kitna|मुनाफा|लाभ|లాభం/i.test(lower)) return { kind: "profit" };
  const amountMatch = lower.match(/(?:₹|rs\.?|total)\s*(\d[\d,]*)|(\d[\d,]*)\s*(?:rupees?|rupaye|rupay|rs|₹|रुपये|रुपए|రూపాయ)/);
  const amount = amountMatch ? toNumber(amountMatch[1] ?? amountMatch[2] ?? "0") : (nums[nums.length - 1] ?? 0);
  const nameMatch = text.match(/^([A-Za-z\u0900-\u097F\u0C00-\u0C7F]+)/);
  const name = nameMatch ? titleCase(nameMatch[1] ?? "") : "Customer";
  if (/udhaar|udhar|credit|उधार|అప్పు|borrow/i.test(lower) && amount > 0)
    return { kind: "credit", customer: name, amount };
  if (/paid|payment|diye|de diya|chukaya|भुगतान|दिए|చెల్లి/i.test(lower) && amount > 0)
    return { kind: "payment", customer: name, amount };
  const qtyItem = lower.match(/(\d+)\s+([a-z\u0900-\u097F\u0C00-\u0C7F]+)/);
  if (qtyItem && amount > 0) {
    const quantity = Number(qtyItem[1]);
    const word = qtyItem[2] ?? "item";
    if (quantity !== amount) return { kind: "sale", item: titleCase(word), quantity, total: amount };
  }
  if (/sale|order|bech|बिक|mile|అమ్మ/i.test(lower) && amount > 0)
    return { kind: "sale", item: "Items", quantity: 1, total: amount };
  return { kind: "unknown" };
}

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

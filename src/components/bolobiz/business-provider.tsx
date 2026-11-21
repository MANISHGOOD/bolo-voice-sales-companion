import { useState, type ReactNode } from "react";
import { initialTransactions, salesAfterConfirmation, type Transaction } from "@/lib/business";
import { BusinessContext } from "./business-context";
export function BusinessProvider({ children }: { children: ReactNode }) {
  const [sales, setSales] = useState(2450);
  const [orders, setOrders] = useState(18);
  const [pending, setPending] = useState(850);
  const [transactions, setTransactions] = useState(initialTransactions);
  const [language, setLanguage] = useState("English");
  const [restocked, setRestocked] = useState(false);
  const [credits, setCredits] = useState([
    { name: "Ramesh Kumar", amount: 400, initials: "RK" },
    { name: "Anjali Reddy", amount: 240, initials: "AR" },
    { name: "Suresh Patel", amount: 210, initials: "SP" },
  ]);
  function confirmSale(item: string, quantity: number, total: number) {
    setSales((v) => salesAfterConfirmation(v, total));
    setOrders((v) => v + quantity);
    setTransactions((v) => [
      {
        id: crypto.randomUUID(),
        item,
        quantity,
        total,
        customer: "Walk-in customer",
        time: "Just now",
        type: "sale",
        paid: true,
      },
      ...v,
    ]);
  }
  function recordPayment(customer: string, amount: number) {
    const credit = credits.find((c) => c.name === customer);
    if (!credit || amount <= 0 || amount > credit.amount) return;
    setPending((v) => v - amount);
    setCredits((v) =>
      v.map((c) => (c.name === customer ? { ...c, amount: c.amount - amount } : c)),
    );
    setTransactions((v) => [
      {
        id: crypto.randomUUID(),
        item: "Customer payment",
        quantity: 1,
        total: amount,
        customer,
        time: "Just now",
        type: "payment",
        paid: true,
      },
      ...v,
    ]);
  }
  return (
    <BusinessContext.Provider
      value={{
        sales,
        orders,
        pending,
        transactions,
        language,
        setLanguage,
        confirmSale,
        recordPayment,
        credits,
        restocked,
        restock: () => setRestocked(true),
      }}
    >
      {children}
    </BusinessContext.Provider>
  );
}

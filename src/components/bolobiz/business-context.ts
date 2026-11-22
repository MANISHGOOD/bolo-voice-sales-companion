import { createContext, useContext } from "react";
import type { Transaction } from "@/lib/business";

export type BusinessState = {
  sales: number;
  orders: number;
  pending: number;
  transactions: Transaction[];
  language: string;
  setLanguage: (language: string) => void;
  confirmSale: (item: string, quantity: number, total: number) => void;
  recordPayment: (customer: string, amount: number) => boolean;
  addCredit: (customer: string, amount: number) => void;
  credits: { name: string; amount: number; initials: string }[];
  restocked: boolean;
  restock: () => void;
};

// Keep context identity outside the component's Fast Refresh boundary.
export const BusinessContext = createContext<BusinessState | null>(null);

export function useBusiness() {
  const context = useContext(BusinessContext);
  if (!context) throw new Error("BusinessProvider is required");
  return context;
}
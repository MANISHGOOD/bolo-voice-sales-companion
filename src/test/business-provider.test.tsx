import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { BusinessProvider } from "@/components/bolobiz/business-provider";
import { useBusiness } from "@/components/bolobiz/business-context";

function Consumer({ label }: { label: string }) {
  const { sales, confirmSale } = useBusiness();
  return <button onClick={() => confirmSale("Chicken Biryani", 5, 750)}>{label}: {sales}</button>;
}

afterEach(cleanup);

describe("shared business context", () => {
  it("shares state with newly mounted consumers without losing the provider", () => {
    const view = render(<BusinessProvider><Consumer label="Dashboard" /></BusinessProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Dashboard: 2450" }));
    view.rerender(<BusinessProvider><Consumer key="records" label="Records" /></BusinessProvider>);
    expect(screen.getByRole("button", { name: "Records: 3200" })).toBeInTheDocument();
  });
});
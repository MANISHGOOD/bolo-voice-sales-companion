import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Search,
  ArrowUpRight,
  TrendingUp,
  Wallet,
  Package,
  Check,
  ChevronRight,
  Store,
  MapPin,
  Languages,
  CircleHelp,
  ShieldCheck,
  Mic,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shell, PageHeading, VoiceShortcut } from "./shell";
import { useBusiness } from "./business-provider";
import { TransactionRow } from "./dashboard";
import { money } from "@/lib/business";
import { speak } from "./voice";
export function RevenueChart({ weekly = false }: { weekly?: boolean }) {
  const heights = weekly ? [48, 66, 52, 81, 67, 93, 72] : [25, 42, 36, 62, 52, 84, 72];
  return (
    <div className="revenue-chart" aria-label={weekly ? "Weekly sales chart" : "Daily sales chart"}>
      <div className="chart-scale">
        <span>₹3k</span>
        <span>₹2k</span>
        <span>₹1k</span>
        <span>0</span>
      </div>
      <div className="chart-plot">
        {heights.map((height, i) => (
          <div className="chart-column" key={i}>
            <div className={`chart-bar bar-${height} ${i === 5 ? "highlight" : ""}`}>
              <span>{money(height * 30)}</span>
            </div>
            <small>
              {weekly
                ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i]
                : ["8 am", "10 am", "12 pm", "2 pm", "4 pm", "6 pm", "8 pm"][i]}
            </small>
          </div>
        ))}
      </div>
    </div>
  );
}
export function Records() {
  const { sales, transactions } = useBusiness();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [period, setPeriod] = useState("Today");
  const filtered = transactions.filter(
    (t) =>
      `${t.item} ${t.customer}`.toLowerCase().includes(search.toLowerCase()) &&
      (filter === "All" ||
        (filter === "Sales" && t.type === "sale") ||
        (filter === "Payments" && t.type === "payment") ||
        (filter === "Pending" && !t.paid)),
  );
  return (
    <Shell>
      <PageHeading
        title="Your business, on record."
        subtitle="Every sale. Every payment. All in one place."
      />
      <div className="summary-band">
        <div>
          <p>{period === "Today" ? "Today's sales" : "This week’s sales"}</p>
          <h2>{money(period === "Today" ? sales : sales + 12380)}</h2>
          <span className="growth">
            <ArrowUpRight size={14} />
            18% from yesterday
          </span>
        </div>
        <div className="segmented">
          {["Today", "This week"].map((p) => (
            <Button
              variant="ghost"
              className={p === period ? "selected" : ""}
              key={p}
              onClick={() => setPeriod(p)}
            >
              {p}
            </Button>
          ))}
        </div>
      </div>
      <RevenueChart weekly={period === "This week"} />
      <VoiceShortcut label="Add a sale by speaking" />
      <section className="records-section">
        <div className="section-heading">
          <h2>Transactions</h2>
          <span>{transactions.length} records</span>
        </div>
        <div className="search-field">
          <Search size={18} />
          <input
            aria-label="Search transactions"
            placeholder="Search a name or an item"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <Button
              variant="ghost"
              size="icon"
              aria-label="Clear search"
              onClick={() => setSearch("")}
            >
              <X />
            </Button>
          )}
        </div>
        <div className="filter-tabs">
          {["All", "Sales", "Payments", "Pending"].map((f) => (
            <Button
              variant="ghost"
              className={f === filter ? "selected" : ""}
              key={f}
              onClick={() => setFilter(f)}
            >
              {f}
            </Button>
          ))}
        </div>
        <p className="list-date">TODAY · 21 NOVEMBER</p>
        {filtered.map((t) => (
          <TransactionRow key={t.id} transaction={t} />
        ))}
        {!filtered.length && (
          <div className="empty-state">
            <Search size={26} />
            <h3>No transactions found</h3>
            <p>Try a different name, item, or filter.</p>
          </div>
        )}
      </section>
    </Shell>
  );
}
export function Payments() {
  const { pending, credits, transactions, recordPayment } = useBusiness();
  const [selected, setSelected] = useState<string | null>(null);
  const [amount, setAmount] = useState(200);
  const [notice, setNotice] = useState("");
  const credit = credits.find((c) => c.name === selected);
  function pay() {
    if (!credit || amount <= 0 || amount > credit.amount) return;
    recordPayment(credit.name, amount);
    setNotice(`${money(amount)} received from ${credit.name}`);
    speak(`${amount} rupees payment recorded successfully.`);
    setSelected(null);
  }
  return (
    <Shell>
      <PageHeading
        title="Good business. Clear dues."
        subtitle="Keep track of credit, without the awkward reminders."
      />
      <div className="credit-summary">
        <span className="stat-icon amber-icon">
          <Wallet />
        </span>
        <p>Total outstanding</p>
        <h2>{money(pending)}</h2>
        <span>Across {credits.filter((c) => c.amount > 0).length} customers</span>
      </div>
      <VoiceShortcut label="Record payment by speaking" />
      <p className="example-caption">“Ramesh paid 200 rupees”</p>
      {notice && (
        <div className="success-notice" role="status">
          <Check size={18} />
          {notice}
        </div>
      )}
      <div className="section-heading">
        <h2>Customer credit</h2>
        <span>{credits.length} customers</span>
      </div>
      <div className="customer-list">
        {credits.map((c, i) => (
          <div className="customer-row" key={c.name}>
            <span className={`customer-avatar customer-${i}`}>{c.initials}</span>
            <div>
              <strong>{c.name}</strong>
              <small>{c.amount ? "Last purchase · Today" : "All settled up"}</small>
            </div>
            <div className="customer-amount">
              <strong>{money(c.amount)}</strong>
              <Button
                variant="link"
                disabled={!c.amount}
                onClick={() => {
                  setSelected(c.name);
                  setAmount(Math.min(200, c.amount));
                }}
              >
                {c.amount ? "Record payment" : "Settled"}
                <ChevronRight size={12} />
              </Button>
            </div>
          </div>
        ))}
      </div>
      <section className="records-section">
        <div className="section-heading">
          <h2>Payment history</h2>
          <span>Today</span>
        </div>
        {transactions
          .filter((t) => t.type === "payment")
          .map((t) => (
            <TransactionRow key={t.id} transaction={t} />
          ))}
      </section>
      {selected && (
        <div className="modal-backdrop">
          <div
            className="payment-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-title"
          >
            <div className="section-heading">
              <h2 id="payment-title">Record payment</h2>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Close payment"
                onClick={() => setSelected(null)}
              >
                <X />
              </Button>
            </div>
            <p>{selected}</p>
            <p className="page-subtitle">Outstanding: {money(credit?.amount ?? 0)}</p>
            <label className="payment-label">
              Amount received (₹)
              <input
                autoFocus
                type="number"
                min="1"
                max={credit?.amount}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
              />
            </label>
            <Button
              className="full-button"
              disabled={amount <= 0 || amount > (credit?.amount ?? 0)}
              onClick={pay}
            >
              <Check size={18} />
              Confirm payment
            </Button>
          </div>
        </div>
      )}
    </Shell>
  );
}
export function Insights() {
  const { sales } = useBusiness();
  const [period, setPeriod] = useState("Today");
  const revenue = period === "Today" ? sales : sales + 12380;
  const expenses = period === "Today" ? 1380 : 8420;
  return (
    <Shell>
      <PageHeading
        title="A clearer picture."
        subtitle="Small insights to help your business grow."
      />
      <div className="section-heading">
        <h2>Your performance</h2>
        <div className="segmented">
          {["Today", "This week"].map((p) => (
            <Button
              key={p}
              variant="ghost"
              className={p === period ? "selected" : ""}
              onClick={() => setPeriod(p)}
            >
              {p}
            </Button>
          ))}
        </div>
      </div>
      <div className="insight-stats">
        <div>
          <span>Total revenue</span>
          <strong>{money(revenue)}</strong>
          <small className="growth">
            <TrendingUp size={13} />
            18% growth
          </small>
        </div>
        <div>
          <span>Expenses</span>
          <strong>{money(expenses)}</strong>
          <small>Ingredients & supplies</small>
        </div>
        <div className="profit-stat">
          <span>Estimated profit</span>
          <strong>{money(revenue - expenses)}</strong>
          <small>Looking good!</small>
        </div>
      </div>
      <div className="section-heading chart-heading">
        <h2>Sales overview</h2>
        <span className="chart-legend">
          <span className="live-dot" />
          Sales
        </span>
      </div>
      <RevenueChart weekly={period === "This week"} />
      <div className="insight-note">
        <span className="insight-sparkle">
          <Sparkles size={23} />
        </span>
        <p className="eyebrow">A LITTLE INSIGHT FROM BOLOBIZ</p>
        <h3>Your biryani is a crowd favourite.</h3>
        <p>
          Chicken Biryani brings in 62% of your sales. Prepare a little extra for the evening rush —
          Saturday is usually your busiest day.
        </p>
        <Button
          variant="link"
          onClick={() =>
            speak(
              `Your revenue is ${revenue} rupees. Your estimated profit is ${revenue - expenses} rupees. Chicken biryani brings in 62 percent of your sales.`,
            )
          }
        >
          <Volume2 size={17} />
          Listen to this insight
        </Button>
      </div>
      <div className="section-heading">
        <h2>Keep an eye on</h2>
      </div>
      <Button variant="ghost" asChild className="inventory-alert">
        <Link to="/inventory">
          <Package size={22} />
          <div>
            <strong>Stock up on your best sellers</strong>
            <p>Rice and chicken for the evening rush</p>
          </div>
          <ChevronRight />
        </Link>
      </Button>
      <VoiceShortcut label="Explain my business performance" />
    </Shell>
  );
}
export function Inventory() {
  const { restocked, restock } = useBusiness();
  const [notice, setNotice] = useState(false);
  const stock = [
    {
      name: "Basmati Rice",
      quantity: restocked ? "12 kg" : "2 kg",
      status: restocked ? "In stock" : "Low stock",
      category: "Grains",
    },
    { name: "Chicken", quantity: "5 kg", status: "In stock", category: "Fresh produce" },
    { name: "Cooking Oil", quantity: "4 litres", status: "In stock", category: "Essentials" },
    { name: "Biryani Spices", quantity: "800 g", status: "In stock", category: "Spices" },
    { name: "Meal Containers", quantity: "45 pieces", status: "In stock", category: "Packaging" },
  ];
  return (
    <Shell>
      <PageHeading
        title="Ready for the next order."
        subtitle="A little stock check goes a long way."
      />
      <div className="section-heading">
        <h2>Your inventory</h2>
        <span>5 items</span>
      </div>
      {stock.map((s, i) => (
        <div className="stock-row" key={s.name}>
          <span className={`quick-icon ${i === 0 ? "amber" : "green"}`}>
            <Package />
          </span>
          <div>
            <strong>{s.name}</strong>
            <small>{s.category}</small>
          </div>
          <div>
            <strong>{s.quantity}</strong>
            <small className={s.status === "Low stock" ? "pending-label" : "paid-label"}>
              {s.status}
            </small>
          </div>
        </div>
      ))}
      {!restocked && (
        <div className="insight-note">
          <Sparkles size={21} />
          <h3>A little extra rice for tonight?</h3>
          <p>You have enough for about 10 orders. Add 10 kg before the evening rush.</p>
          <Button
            onClick={() => {
              restock();
              setNotice(true);
            }}
          >
            <Check size={17} />
            Record 10 kg restock
          </Button>
        </div>
      )}
      {notice && (
        <div className="success-notice">
          <Check size={18} />
          Rice restocked. You’re ready for the evening!
        </div>
      )}
      <VoiceShortcut label="Update stock by speaking" />
    </Shell>
  );
}
export function Profile() {
  const { language, setLanguage } = useBusiness();
  const [help, setHelp] = useState(false);
  return (
    <Shell>
      <PageHeading
        title="Your little business world."
        subtitle="Made for you, and the way you work."
      />
      <div className="profile-intro">
        <span className="profile-avatar">N</span>
        <h2>Nasrin</h2>
        <p>Business owner</p>
      </div>
      <div className="profile-business">
        <Store size={24} />
        <div>
          <strong>Nasrin Home Food</strong>
          <small>
            <MapPin size={12} />
            Hyderabad, Telangana
          </small>
        </div>
        <span className="business-tag">
          <Check size={12} />
          Active
        </span>
      </div>
      <div className="section-heading">
        <h2>Preferences</h2>
      </div>
      <div className="settings-row">
        <Languages size={22} />
        <div>
          <strong>Your language</strong>
          <p>Speak in the language you’re comfortable with</p>
        </div>
      </div>
      <div className="language-tabs profile-languages">
        {["Hindi", "Telugu", "English"].map((l) => (
          <Button
            variant="ghost"
            className={l === language ? "selected" : ""}
            key={l}
            onClick={() => setLanguage(l)}
          >
            {l}
          </Button>
        ))}
      </div>
      <Button variant="ghost" className="settings-row full-settings" onClick={() => setHelp(!help)}>
        <CircleHelp size={22} />
        <span>Help & support</span>
        <ChevronRight size={18} />
      </Button>
      {help && (
        <div className="help-panel">
          <strong>We’re here for your business.</strong>
          <p>
            This interactive demo uses sample records. Try the microphone, choose a sample command,
            and review your sale before confirming.
          </p>
        </div>
      )}
      <div className="settings-row">
        <ShieldCheck size={22} />
        <div>
          <strong>Your business stays yours</strong>
          <p>Demo records are kept for this session only.</p>
        </div>
      </div>
      <VoiceShortcut label="Ask BoloBiz anything" />
      <div className="profile-footer">
        <Sparkles size={18} />
        <strong>BoloBiz</strong>
        <p>Aap bolo. BoloBiz sambhale.</p>
        <small>Made with care, for India's small businesses.</small>
      </div>
    </Shell>
  );
}

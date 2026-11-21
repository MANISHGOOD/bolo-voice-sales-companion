import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  ArrowRight,
  Mic,
  IndianRupee,
  ShoppingBag,
  Wallet,
  Package,
  BarChart3,
  ChevronRight,
  Sparkles,
  Check,
  Clock3,
  Sun,
  Volume2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBusiness } from "./business-provider";
import { FoodArt } from "./brand";
import { money, type Transaction } from "@/lib/business";
import { Shell } from "./shell";
export function TransactionRow({ transaction: t }: { transaction: Transaction }) {
  return (
    <div className="transaction-row">
      <div className={`transaction-art ${t.type === "payment" ? "payment-art" : ""}`}>
        {t.type === "payment" ? <Wallet size={22} /> : <FoodArt meal={t.item.includes("Veg")} />}
      </div>
      <div className="transaction-info">
        <strong>{t.item}</strong>
        <p>
          {t.customer}
          <span>·</span>
          {t.time}
        </p>
      </div>
      <div className="transaction-value">
        <strong>+{money(t.total)}</strong>
        <small className={t.paid ? "paid-label" : "pending-label"}>
          {t.paid ? <Check size={10} /> : <Clock3 size={10} />} {t.paid ? "Received" : "Pending"}
        </small>
      </div>
    </div>
  );
}
export function Dashboard() {
  const { sales, orders, pending, transactions, restocked } = useBusiness();
  return (
    <Shell>
      <section className="welcome">
        <div className="greeting">
          <Sun size={17} />
          <span>Namaste! Welcome to BoloBiz</span>
        </div>
        <div className="business-heading">
          <h1>
            Nasrin Home Food<span className="greeting-dot">.</span>
          </h1>
          <span className="business-tag">
            <span className="live-dot" />
            Business is looking good
          </span>
        </div>
        <div className="day-line">
          <span>Let's make today a little easier.</span>
          <span>
            Saturday, 21 November <span className="date-year">2026</span>
          </span>
        </div>
      </section>
      <section className="stats-grid">
        <div className="stat-card sales-card">
          <div className="stat-label">
            <span className="stat-icon">
              <IndianRupee size={18} />
            </span>
            Today's sales
            <ArrowUpRight size={17} />
          </div>
          <div className="stat-value">{money(sales)}</div>
          <div className="stat-foot">
            <span className="growth">
              <ArrowUpRight size={12} />
              18%
            </span>
            <span>vs. yesterday</span>
            <svg className="mini-trend" viewBox="0 0 94 26" aria-hidden="true">
              <path
                d="m1 22 10-3 8 2 11-9 9 4 10-9 10 3 10-6 11 2 12-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">
            <span className="stat-icon orange-icon">
              <ShoppingBag size={18} />
            </span>
            Orders today
          </div>
          <div className="stat-value">
            {orders}
            <span className="stat-unit">orders</span>
          </div>
          <div className="stat-foot">Made with love, served fresh</div>
        </div>
        <Button asChild variant="ghost" className="stat-card pending-card">
          <Link to="/payments">
            <div className="stat-label">
              <span className="stat-icon amber-icon">
                <Wallet size={18} />
              </span>
              Pending payments
              <ChevronRight size={16} />
            </div>
            <div className="stat-value">{money(pending)}</div>
            <div className="stat-foot">
              <span>From 3 customers</span>
              <span className="collect-link">
                Collect <ArrowRight size={12} />
              </span>
            </div>
          </Link>
        </Button>
      </section>
      <section className="speak-section">
        <div className="speak-eyebrow">
          <span className="sparkle-icon">
            <Sparkles size={15} />
          </span>{" "}
          YOUR VOICE. YOUR BUSINESS.
        </div>
        <h2>Aap bolo. BoloBiz sambhale.</h2>
        <p>Sales, payments, stock — just say it.</p>
        <Button className="main-microphone" asChild aria-label="Tap and Speak">
          <Link to="/voice">
            <Mic />
          </Link>
        </Button>
        <strong className="tap-label">Tap and Speak</strong>
        <div className="language-caption">
          <span className="live-dot" />
          Hindi, Telugu or English
        </div>
        <Button variant="ghost" asChild className="sample-command">
          <Link to="/voice">
            <Volume2 size={15} />
            <span>“Aaj 5 biryani orders mile”</span>
            <ArrowUpRight size={14} />
          </Link>
        </Button>
        <div className="speak-decoration decoration-left" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className="speak-decoration decoration-right" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
      </section>
      <section className="quick-section">
        <div className="section-heading">
          <h2>Quick actions</h2>
          <span>A little shortcut for your day</span>
        </div>
        <div className="quick-actions">
          {[
            { label: "Sales", to: "/records" as const, icon: IndianRupee, cls: "green" },
            { label: "Payments", to: "/payments" as const, icon: Wallet, cls: "orange" },
            { label: "Inventory", to: "/inventory" as const, icon: Package, cls: "amber" },
            { label: "Reports", to: "/insights" as const, icon: BarChart3, cls: "blue" },
          ].map((a) => (
            <Button key={a.label} variant="ghost" asChild className="quick-action">
              <Link to={a.to}>
                <span className={`quick-icon ${a.cls}`}>
                  <a.icon size={22} />
                </span>
                <span>{a.label}</span>
                <ChevronRight className="quick-arrow" size={15} />
              </Link>
            </Button>
          ))}
        </div>
      </section>
      {!restocked && (
        <Button variant="ghost" asChild className="inventory-alert">
          <Link to="/inventory">
            <span className="alert-icon">
              <Package size={19} />
            </span>
            <div>
              <strong>A little heads-up on your stock</strong>
              <p>Basmati rice is running low · 2 kg left</p>
            </div>
            <ChevronRight size={18} />
          </Link>
        </Button>
      )}
      <section className="recent-section">
        <div className="section-heading">
          <h2>Recent transactions</h2>
          <Button asChild variant="link" className="view-all">
            <Link to="/records">
              View all <ArrowRight size={14} />
            </Link>
          </Button>
        </div>
        <div className="transactions-list">
          {transactions.slice(0, 3).map((t) => (
            <TransactionRow transaction={t} key={t.id} />
          ))}
        </div>
      </section>
      <div className="dashboard-footer">
        <span className="footer-logo">
          <Sparkles size={13} />
        </span>
        Small steps. Big business.<span className="footer-dot">·</span>Made for you.
      </div>
    </Shell>
  );
}

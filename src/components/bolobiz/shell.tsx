import { Link, useRouterState } from "@tanstack/react-router";
import {
  Home,
  BookOpen,
  ChartNoAxesCombined,
  UserRound,
  Mic,
  Store,
  ChevronDown,
  Bell,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandMark } from "./brand";
import { useBusiness } from "./business-provider";
import { useState, type ReactNode } from "react";
const nav = [
  { path: "/" as const, label: "Home", icon: Home },
  { path: "/records" as const, label: "Records", icon: BookOpen },
  { path: "/insights" as const, label: "Insights", icon: ChartNoAxesCombined },
  { path: "/profile" as const, label: "Profile", icon: UserRound },
];
export function Shell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (state) => state.location.pathname });
  const { language, setLanguage, restocked } = useBusiness();
  const [notifications, setNotifications] = useState(false);
  const [languages, setLanguages] = useState(false);
  const voice = path === "/voice" || path === "/confirm";
  return (
    <div className="app-shell">
      <aside className="desktop-sidebar">
        <Link to="/" className="brand">
          <span className="brand-mark">
            <BrandMark />
          </span>
          <span>
            Bolo<span className="brand-orange">Biz</span>
          </span>
        </Link>
        <div className="workspace-label">YOUR WORKSPACE</div>
        <div className="sidebar-business">
          <span className="store-icon">
            <Store size={20} />
          </span>
          <div>
            <strong>Nasrin Home Food</strong>
            <small>Hyderabad, India</small>
          </div>
        </div>
        <nav className="sidebar-nav">
          {nav.map((n) => (
            <Button
              key={n.path}
              variant="ghost"
              asChild
              className={path === n.path ? "side-link active" : "side-link"}
            >
              <Link to={n.path}>
                <n.icon size={20} />
                {n.label}
              </Link>
            </Button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <Sparkles size={19} />
          <span>
            A little help.
            <br />
            <strong>A lot more possibility.</strong>
          </span>
        </div>
      </aside>
      <div className="app-main">
        <header className="topbar">
          <Link to="/" className="brand">
            <span className="brand-mark">
              <BrandMark />
            </span>
            <span>
              Bolo<span className="brand-orange">Biz</span>
            </span>
          </Link>
          <div className="desktop-header-label">
            <span className="live-dot" />
            Your everyday business companion
          </div>
          <div className="header-actions">
            <div className="language-menu">
              <Button
                variant="ghost"
                className="language-button"
                onClick={() => setLanguages(!languages)}
              >
                <span className="language-symbol">अ</span>
                {language === "English" ? "EN" : language === "Hindi" ? "HI" : "TE"}
                <ChevronDown size={13} />
              </Button>
              {languages && (
                <div className="popover-menu">
                  {["English", "Hindi", "Telugu"].map((l) => (
                    <Button
                      key={l}
                      variant="ghost"
                      onClick={() => {
                        setLanguage(l);
                        setLanguages(false);
                      }}
                    >
                      {l}
                    </Button>
                  ))}
                </div>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="notification-button"
              aria-label="Notifications"
              onClick={() => setNotifications(!notifications)}
            >
              <Bell size={21} />
              <span className="notification-dot" />
            </Button>
          </div>
        </header>
        {notifications && (
          <div className="notification-panel">
            <strong>You're all caught up</strong>
            <p>
              {restocked
                ? "Your inventory is ready for the day."
                : "Basmati rice is running low. Time to restock."}
            </p>
            <Button variant="link" asChild>
              <Link to="/inventory">View inventory</Link>
            </Button>
          </div>
        )}
        <main className={voice ? "page-content voice-page-content" : "page-content"}>
          {children}
        </main>
        {!voice && (
          <nav className="bottom-nav">
            {nav.map((n) => (
              <Button
                variant="ghost"
                asChild
                key={n.path}
                className={path === n.path ? "bottom-link active" : "bottom-link"}
              >
                <Link to={n.path}>
                  <n.icon />
                  <span>{n.label}</span>
                </Link>
              </Button>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}
export function VoiceShortcut({ label = "Tap and speak" }: { label?: string }) {
  return (
    <Button asChild className="voice-shortcut">
      <Link to="/voice">
        <Mic size={20} />
        {label}
      </Link>
    </Button>
  );
}
export function PageHeading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="page-heading">
      <div>
        <p className="eyebrow">NASRIN HOME FOOD</p>
        <h1>{title}</h1>
        <p className="page-subtitle">{subtitle}</p>
      </div>
    </div>
  );
}

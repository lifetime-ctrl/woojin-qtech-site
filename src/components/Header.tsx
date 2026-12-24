import { useEffect, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import Logo from "./Logo";

const NAV = [
  { to: "/company", label: "회사소개", en: "COMPANY" },
  { to: "/products", label: "제품소개", en: "PRODUCTS" },
  { to: "/simulation", label: "시뮬레이션", en: "SIMULATION" },
  { to: "/contact", label: "문의사항", en: "CONTACT" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 20);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className={`hd ${solid || open ? "solid" : ""}`}>
      <Link to="/" className="hd-brand" aria-label="우진큐앤텍 홍보관 처음으로">
        <Logo size={30} />
        <span>
          <b>우진큐앤텍</b>
          <small>WOOJIN Q&amp;T SHOWROOM</small>
        </span>
      </Link>
      <nav className={`hd-nav ${open ? "open" : ""}`}>
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} className={({ isActive }) => (isActive ? "on" : "")}>
            <small>{n.en}</small>
            {n.label}
          </NavLink>
        ))}
      </nav>
      <button className="hd-menu" aria-label="메뉴 열기" aria-expanded={open} onClick={() => setOpen(!open)}>
        <i />
        <i />
      </button>
    </header>
  );
}

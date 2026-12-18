import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

const navigation = [
  { label: "홈", english: "HOME", to: "/" },
  { label: "회사소개", english: "COMPANY", to: "/company" },
  { label: "제품소개", english: "PRODUCT", to: "/products" },
  { label: "기술소개", english: "TECHNOLOGY", to: "/technology" },
  { label: "견적문의", english: "QUOTE", to: "/quote" },
];

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link
          to="/"
          className="brand"
          aria-label="우진큐앤텍 홈"
          onClick={closeMenu}
        >
          <span className="brand-mark" aria-hidden="true">
            WJ
          </span>
          <span className="brand-name">
            <strong>우진큐앤텍</strong>
            <small>WOOJIN Q&amp;TECH</small>
          </span>
        </Link>

        <button
          className="mobile-menu-toggle"
          type="button"
          aria-label={menuOpen ? "메뉴 닫기" : "메뉴 열기"}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <nav className="desktop-nav" aria-label="주요 메뉴">
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `nav-link${isActive ? " is-active" : ""}`
              }
            >
              <span>{item.label}</span>
              <small>{item.english}</small>
            </NavLink>
          ))}
          <NavLink className="header-contact" to="/contact">
            문의하기 <ArrowUpRight size={15} aria-hidden="true" />
          </NavLink>
        </nav>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="primary-navigation"
            className="mobile-nav"
            aria-label="모바일 주요 메뉴"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
          >
            {navigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={closeMenu}
                className={({ isActive }) =>
                  `mobile-nav-link${isActive ? " is-active" : ""}`
                }
              >
                <span>{item.label}</span>
                <small>{item.english}</small>
              </NavLink>
            ))}
            <NavLink
              className="mobile-nav-contact"
              to="/contact"
              onClick={closeMenu}
            >
              문의하기 <ArrowUpRight size={16} aria-hidden="true" />
            </NavLink>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

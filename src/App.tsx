import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Company from "./pages/Company";
import Products from "./pages/Products";
import Simulation from "./pages/Simulation";
import Contact from "./pages/Contact";

const TITLES: Record<string, string> = {
  "/company": "회사소개",
  "/products": "제품소개",
  "/simulation": "시뮬레이션",
  "/contact": "문의사항",
};

function RouteEffects() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    document.title = TITLES[pathname] ? `${TITLES[pathname]} | 우진큐앤텍 홍보관` : "우진큐앤텍 홍보관 | 표면처리 자동화 솔루션";
    document.body.dataset.page = pathname.split("/")[1] || "home";
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <RouteEffects />
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/company" element={<Company />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:slug" element={<Navigate to="/products" replace />} />
        <Route path="/simulation" element={<Simulation />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/quote" element={<Navigate to="/contact" replace />} />
        <Route path="/technology" element={<Navigate to="/simulation" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}

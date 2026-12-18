import { useEffect } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import SiteFooter from "./components/SiteFooter";
import SiteHeader from "./components/SiteHeader";
import HomePage from "./pages/HomePage";
import CompanyPage from "./pages/CompanyPage";
import ContactPage from "./pages/ContactPage";
import InformationPage from "./pages/InformationPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import ProductsPage from "./pages/ProductsPage";
import QuotePage from "./pages/QuotePage";
import TechnologyPage from "./pages/TechnologyPage";

const pageNames: Record<string, string> = {
  "/company": "회사소개",
  "/technology": "기술소개",
  "/contact": "제품 문의",
  "/quote": "견적문의",
};

function RouteEffects() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    const pageTitle =
      pathname === "/"
        ? "우진큐앤텍 | 표면처리 자동화 솔루션"
        : pathname.startsWith("/products/")
          ? "제품 상세 | 우진큐앤텍"
          : pathname === "/products"
            ? "제품소개 | 우진큐앤텍"
            : `${pageNames[pathname] ?? pathname.slice(1).toUpperCase()} | 우진큐앤텍`;
    document.title = pageTitle;
  }, [pathname]);

  return null;
}

function SiteRoutes() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <RouteEffects />
      <SiteHeader />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/:slug" element={<ProductDetailPage />} />
        <Route path="/company" element={<CompanyPage />} />
        <Route path="/technology" element={<TechnologyPage />} />
        <Route path="/quote" element={<QuotePage />} />
        <Route path="/simulation" element={<Navigate to="/quote" replace />} />
        <Route path="/customer" element={<Navigate to="/quote" replace />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/404" element={<InformationPage />} />
        <Route path="*" element={<InformationPage />} />
      </Routes>
      <SiteFooter />
    </BrowserRouter>
  );
}

export default function App() {
  return <SiteRoutes />;
}

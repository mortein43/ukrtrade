import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import Home from "./pages/Home";
import Contact from "./pages/Contact";
import AboutUs from "./pages/AboutUs";
import ProductPage from "./pages/ProductPage";
import AdminLayout from "./components/admin/AdminLayout";
import CategoriesPage from "./pages/admin/categories/CategoriesPage";
import ProductsPage from "./pages/admin/products/ProductsPage";
import LoginPage from "./pages/admin/LoginPage";
import ProtectedRoute from "./components/ProtectedRoute";
import LanguageWrapper from "./components/LanguageWrapper";

export default function AppRoutes({ isFooterOpen, setIsFooterOpen }) {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/en" replace />} />
      <Route
        path="/:lang"
        element={
          <LanguageWrapper>
            <Outlet />
          </LanguageWrapper>
        }
      >
        <Route
          index
          element={
            <Home
              isFooterOpen={isFooterOpen}
              setIsFooterOpen={setIsFooterOpen}
            />
          }
        />
        <Route path="aboutus" element={<AboutUs />} />
        <Route path="contact" element={<Contact />} />
        <Route path=":categorySlug/:slug" element={<ProductPage />} />
      </Route>
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/admin/*"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="categories" replace />} />
        <Route path="categories" element={<CategoriesPage />} />
        <Route path="products" element={<ProductsPage />} />
      </Route>
    </Routes>
  );
}

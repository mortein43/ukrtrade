import { NavLink } from "react-router-dom";

export default function AdminNav() {
  return (
    <nav className="space-y-4 flex flex-col">
      <NavLink
        to="/admin/categories"
        className={({ isActicve }) =>
          isActicve ? "text-blue-600 font-bold" : "text-gray-700"
        }
      >
        Категорії
      </NavLink>
      <NavLink
        to="/admin/products"
        className={({ isActicve }) =>
          isActicve ? "text-blue-600 font-bold" : "text-gray-700"
        }
      >
        Товари
      </NavLink>
    </nav>
  );
}

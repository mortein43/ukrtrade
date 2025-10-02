import { useState } from "react";
import BurgerButton from "./BurgerButton";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

export default function NavigationMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const toggleMenu = () => setIsOpen(!isOpen);

  const { t } = useTranslation();
  const { i18n } = useTranslation();
  const lang = i18n.language.split("-")[0];

  return (
    <nav>
      <BurgerButton isOpen={isOpen} toggleMenu={toggleMenu} />
      <ul
        className={`list-none fixed top-0 left-0 w-full h-full bg-white z-40 flex flex-col items-center justify-center gap-y-10 transition-all duration-700 ease-in-out md:static md:flex md:flex-row md:gap-16 md:h-auto md:w-auto md:bg-transparent md:opacity-100 md:pointer-events-auto ${
          isOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        <li>
          <Link
            to={`/${lang}/`}
            className="text-lg hover:opacity-50 transition-all duration-300"
            onClick={toggleMenu}
          >
            {t("home")}
          </Link>
        </li>
        <li>
          <Link
            to={`/${lang}/aboutus`}
            className="text-lg hover:opacity-50 transition-all duration-300"
            onClick={toggleMenu}
          >
            {t("about us")}
          </Link>
        </li>
        <li>
          <Link
            to={`/${lang}/contact`}
            className="text-lg hover:opacity-50 transition-all duration-300"
            onClick={toggleMenu}
          >
            {t("contact")}
          </Link>
        </li>
      </ul>
    </nav>
  );
}

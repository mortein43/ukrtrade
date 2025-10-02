import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import arrowIcon from "../../assets/icons/arrow-down.svg";
import { useNavigate, useLocation } from "react-router-dom";

const flags = {
  uk: { label: "UA", icon: "/flags/ua.svg" },
  ro: { label: "RO", icon: "/flags/ro.svg" },
  en: { label: "EN", icon: "/flags/gb.svg" },
};

export default function LanguageSelector() {
  const { i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  const navigate = useNavigate();
  const location = useLocation();

  const lang = i18n.language.split("-")[0];

  const changeLanguage = (lng) => {
    const pathParts = location.pathname.split("/");
    pathParts[1] = lng;
    const newPath = pathParts.join("/") || "/";
    navigate(newPath, { replace: true });
    i18n.changeLanguage(lng);
    localStorage.setItem("lng", lng);
    setOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div ref={dropdownRef} className="relative inline-block text-left w-22">
      <button
        onClick={() => setOpen(!open)}
        className="w-full bg-white border-none rounded-md pl-2 pr-8 py-1 text-left flex items-center gap-2"
      >
        <img src={flags[lang].icon} alt="flag" width={20} height={20} />
        <span>{flags[lang].label}</span>
        <span className="absolute right-2">
          <img src={arrowIcon} alt="arrow down" />
        </span>
      </button>

      {open && (
        <div className="absolute mt-1 w-full bg-white border-none shadow rounded-md z-10">
          {Object.entries(flags).map(([lng, { label, icon }]) => (
            <button
              key={lng}
              onClick={() => changeLanguage(lng)}
              className="w-full px-2 py-1 hover:bg-gray-100 flex items-center gap-2"
            >
              <img src={icon} alt="flag" width={20} height={20} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

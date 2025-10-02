import "./App.css";
import AppRoutes from "./AppRoutes";
import Header from "./components/Header/Header";
import Footer from "./components/Footer/Footer";
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import "./index.css";

function App() {
  const [isFooterOpen, setIsFooterOpen] = useState(false);
  const { i18n } = useTranslation();
  const location = useLocation();

  useEffect(() => {
    const langFromUrl = location.pathname.split("/")[1];
    const supportedLangs = ["en", "uk", "ro"];

    if (supportedLangs.includes(langFromUrl)) {
      i18n.changeLanguage(langFromUrl);
      document.documentElement.lang = langFromUrl;
    } else {
      i18n.changeLanguage("en");
      document.documentElement.lang = "en";
    }
  }, [location.pathname, i18n]);
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <hr className="my-4 h-8 bg-[#202B46]" />
      <main className="flex-grow">
        <AppRoutes
          isFooterOpen={isFooterOpen}
          setIsFooterOpen={setIsFooterOpen}
        />
      </main>
      <Footer isOpen={isFooterOpen} setIsOpen={setIsFooterOpen} />
    </div>
  );
}

export default App;

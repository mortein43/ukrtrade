import NavigationMenu from "../Header/NavigationMenu";
import { useEffect, useRef, useState, lazy, Suspense } from "react";
import styles from "./Footer.module.css";
import { useTranslation } from "react-i18next";
import Modal from "../Modal/Modal";

const ContactForm = lazy(() => import("./ContactForm"));

export default function Footer({ isOpen, setIsOpen }) {
  const { t } = useTranslation();
  const [isDesktop, setIsDesktop] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const footerRef = useRef(null);

  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 768);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (footerRef.current && !footerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, setIsOpen]);

  return (
    <footer
      ref={footerRef}
      className={`mt-0 fixed bottom-0 left-0 right-0 z-40 bg-[#202B46] text-white px-4 py-2 transition-transform duration-500 ease-in-out
    ${isOpen ? "translate-y-0" : styles["footer-hidden"]} ${
        isDesktop ? styles["show-footer"] : ""
      }
    md:static md:translate-y-0 md:flex md:flex-col md:items-center md:gap-2 md:py-2
    `}
    >
      <h3
        className="text-center font-semibold cursor-pointer md:hidden mb-4"
        onClick={() => setIsOpen((prev) => !prev)}
      >
        {t("contactUs")}
      </h3>
      <section className="hidden md:block w-full">
        <NavigationMenu />
      </section>
      <Suspense>
        {(isOpen || isDesktop) && (
          <ContactForm
            onSubmitCallback={() => {
              setShowModal(true);
              setTimeout(() => {
                setIsOpen(false);
              }, 3000);
            }}
            className={`transition-all duration-500 ease-in-out ${
              isOpen || isDesktop
                ? "opacity-100 scale-y-100"
                : "opacity-0 scale-y-0 pointer-events-none"
            } origin-top`}
          />
        )}
      </Suspense>
      {showModal && (
        <Modal
          message={t("formSentSuccessfully")}
          onClose={() => setShowModal(false)}
        />
      )}
    </footer>
  );
}

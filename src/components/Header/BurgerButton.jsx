import burgerIcon from "../../assets/icons/burger-menu.svg";
import closeIcon from "../../assets/icons/close-burger-menu.svg";

export default function BurgerButton({ isOpen, toggleMenu }) {
  return (
    <button
      onClick={toggleMenu}
      className="w-6 h-6 cursor-pointer block fixed top-4 right-4 md:hidden z-50"
    >
      <img src={isOpen ? closeIcon : burgerIcon} alt="toggle menu" />
    </button>
  );
}

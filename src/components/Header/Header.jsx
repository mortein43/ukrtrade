import LanguageSelector from "../LanguageSelector/LanguageSelector";
import Logo from "./Logo";
import NavigationMenu from "./NavigationMenu";
import Phonelink from "./PhoneLink";

export default function Header() {
  return (
    <header className="flex flex-col min-h-[120px] items-center px-4 py-2 md:flex-row md:justify-between md:items-center  container mx-auto">
      <div
        style={{ width: "135px", height: "auto" }}
        className="flex items-center justify-center"
      >
        <Logo />
      </div>
      <NavigationMenu />
      <div className="flex flex-col gap-2 items-center">
        <Phonelink />
        <LanguageSelector />
      </div>
    </header>
  );
}

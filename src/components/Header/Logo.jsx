import logo from "../../assets/logo.svg";
import { Link } from "react-router-dom";

export default function Logo() {
  return (
    <Link to="/">
      <img
        src={logo}
        alt="Логотип"
        style={{ width: "135px", height: "105px" }}
      />
    </Link>
  );
}

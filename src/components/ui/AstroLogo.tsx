import { Link } from "react-router-dom";
import logo from "../../assets/logo.png";

interface AstroLogoProps {
  tone?: "auto" | "dark-ink";
}

// Transparent PNG (background removed) – works on both light and dark themes.
export default function AstroLogo({ tone = "auto" }: AstroLogoProps) {
  return (
    <Link
      to="/"
      aria-label="Apka Bhagya – Home"
      data-tone={tone}
      className="group inline-flex shrink-0 items-center"
    >
      <img
        src={logo}
        alt="Apka Bhagya"
        width={470}
        height={210}
        decoding="async"
        className="h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-105 sm:h-14"
      />
    </Link>
  );
}

import Account from "./Account";
import { useEffect, useState } from "react";
import { Dumbbell, Menu, X } from "lucide-react";

const links = [
  ["home", "Trang chủ"],
  ["muscles", "Nhóm cơ"],
  ["exercises", "Bài tập"],
  ["schedule", "Lịch tập"],
  ["workout-history", "Nhật ký"],
  ["bmi", "BMI & TDEE"],
  ["thuc-don", "Thực đơn"],
];

function Navbar({ onBrowseExercises }) {
  const [open, setOpen] = useState(false);

  const [scrolled, setScrolled] = useState(window.scrollY > 25);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 25);
    window.addEventListener("scroll", update);
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <header className={scrolled || open ? "navbar" : "navbar overlay"} onKeyDown={(event) => {
      if (event.key === "Escape") setOpen(false);
    }}>
      <a href="#home" className="logo" onClick={() => setOpen(false)}>
        <Dumbbell size={32} strokeWidth={2.6} />
        <span>GYM<span className="logo-accent">ATLAS</span></span>
      </a>
      <button className="menu-toggle" aria-expanded={open} aria-controls="main-nav"
        aria-label={open ? "Đóng menu" : "Mở menu"} onClick={() => setOpen(!open)}>
        {open ? <X /> : <Menu />}
      </button>
      <nav className="nav-links" id="main-nav" aria-label="Điều hướng chính">
        {links.map(([id, label]) => (
          <a key={id} href={"#" + id} onClick={() => {
            setOpen(false);
            if (id === "exercises") onBrowseExercises();
          }}>{label}</a>
        ))}
      </nav>
      <Account closeMenu={() => setOpen(false)} />
    </header>
  );
}

export default Navbar;

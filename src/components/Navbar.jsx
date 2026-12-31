import Account from "./Account";
import { useState } from "react";
import { Menu, X } from "lucide-react";

const links = [
  ["home", "Trang chủ"],
  ["dich-vu", "Dịch vụ"],
  ["muscles", "Nhóm cơ"],
  ["exercises", "Bài tập"],
  ["schedule", "Lịch tập"],
  ["workout-history", "Nhật ký"],
  ["bmi", "BMI & TDEE"],
  ["thuc-don", "Thực đơn"],
];

function Navbar({ onBrowseExercises }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="navbar" onKeyDown={(event) => {
      if (event.key === "Escape") setOpen(false);
    }}>
      <a href="#home" className="logo" onClick={() => setOpen(false)}>
        <span className="brand-photo" aria-hidden="true" />GYM ATLAS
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

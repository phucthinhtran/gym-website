import { useState } from "react";
import { ArrowUpRight, BicepsFlexed, CalendarDays, Calculator, ClipboardList, Dumbbell, Search, Utensils, X } from "lucide-react";
import { exercises } from "../data/exercises";
import { foods } from "../data/foods";

const tools = [
  ["muscles", BicepsFlexed, "Nhóm cơ"],
  ["exercises", Dumbbell, "Bài tập"],
  ["schedule", CalendarDays, "Lịch tập"],
  ["workout-history", ClipboardList, "Nhật ký"],
  ["bmi", Calculator, "BMI & TDEE"],
  ["thuc-don", Utensils, "Thực đơn"],
];

const stats = [
  ["exercises", exercises.length, "Bài tập có video"],
  ["muscles", new Set(exercises.map(x => x.muscle)).size, "Nhóm cơ"],
  ["mon-an", foods.length, "Thực phẩm"],
  ["thuc-don", 3, "Bữa ăn mỗi ngày"],
];

export default function Hero({ search, onSearchChange, onSearch, onBrowseExercises }) {
  const [searching, setSearching] = useState(false);
  return (
    <section className="hero" id="home">
      <div className="stage">
        <div className="guides" aria-hidden="true" />
        <div className="hero-content">
          <p className="hero-label"><Dumbbell size={17}/> Tập đúng kỹ thuật</p>
          <h1><span>Mạnh hơn</span><br/>Mỗi ngày</h1>
          <div className="hero-actions">
            <a href="#exercises" className="browse-all" onClick={onBrowseExercises}>
              Khám phá bài tập <ArrowUpRight size={18}/>
            </a>
            <button className="open-search" aria-expanded={searching} aria-label={searching ? "Đóng tìm kiếm" : "Tìm bài tập"} onClick={() => setSearching(!searching)}>
              {searching ? <X/> : <Search size={20}/>}
            </button>
          </div>
          {searching && <form className="hero-search" role="search" onSubmit={event => {
            event.preventDefault();
            onSearch(search.trim());
          }}>
            <input autoFocus type="search" placeholder="Squat, ngực, tạ đơn…" value={search}
              onChange={event => onSearchChange(event.target.value)} aria-label="Tìm kiếm bài tập" />
            <button>Tìm kiếm</button>
          </form>}
        </div>
      </div>
      <nav className="shortcuts" aria-label="Công cụ tập luyện">
        {tools.map(([id, Icon, title]) => (
          <a key={id} href={"#" + id} onClick={id === "exercises" ? onBrowseExercises : undefined}>
            <Icon size={23} aria-hidden="true"/>{title}
          </a>
        ))}
      </nav>
      <div className="overview">
        <div className="intro">
          <p className="hero-label"><Dumbbell size={16}/> Về Gym Atlas</p>
          <h2><span>Hiểu cơ thể.</span><br/>Tập có kế hoạch.</h2>
          <p>Chọn nhóm cơ, xem hướng dẫn từng động tác và sắp xếp lịch tập theo tuần. Dùng nhật ký để theo dõi mức tạ qua từng buổi.</p>
        </div>
        {stats.map(([id, value, title]) => (
          <a key={id} className="metric" href={"#" + id} onClick={id === "exercises" ? onBrowseExercises : undefined}>
            {title}<strong>{value}<ArrowUpRight/></strong>
          </a>
        ))}
        <div className="plan-link">
          <h3>Dinh dưỡng cá nhân</h3>
          <p>Tính lượng calo cần mỗi ngày và chọn khẩu phần cho từng bữa.</p>
          <a href="#bmi" className="browse-all">Tính TDEE <ArrowUpRight size={16}/></a>
        </div>
      </div>
    </section>
  );
}

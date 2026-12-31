import { useState } from "react";
import { ArrowRight, Check, BicepsFlexed, CalendarDays, Calculator, ClipboardList, Dumbbell, Search, Utensils, X } from "lucide-react";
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

export default function Hero({ search, onSearchChange, onSearch, onBrowseExercises }) {
  const [searching, setSearching] = useState(false);
  return (
    <section className="hero" id="home">
      <div className="stage">
        <div className="hero-photo" aria-hidden="true" />
        <div className="hero-content">
          <p className="hero-label">Gym Atlas — Tập luyện & dinh dưỡng</p>
          <h1>Tập đúng.<br/>Mạnh hơn<br/>mỗi ngày.</h1>
          <p className="hero-copy">Xem hướng dẫn từng động tác và lên lịch tập phù hợp với mục tiêu của bạn.</p>
          <div className="hero-actions">
            <a href="#exercises" className="browse-all" onClick={onBrowseExercises}>
              Khám phá bài tập <ArrowRight size={21}/>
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
          <ul className="benefits">
            <li><Check/> {exercises.length} video hướng dẫn cho {new Set(exercises.map(x => x.muscle)).size} nhóm cơ</li>
            <li><Check/> Nhật ký theo dõi tiến độ tập luyện</li>
            <li><Check/> <a href="#thuc-don">Thực đơn 3 bữa</a> · <a href="#mon-an">{foods.length} thực phẩm</a></li>
          </ul>
        </div>
      </div>
      <nav className="shortcuts" aria-label="Công cụ tập luyện">
        {tools.map(([id, Icon, title]) => (
          <a key={id} href={"#" + id} onClick={id === "exercises" ? onBrowseExercises : undefined}>
            <Icon size={23} aria-hidden="true"/>{title}
          </a>
        ))}
      </nav>
    </section>
  );
}

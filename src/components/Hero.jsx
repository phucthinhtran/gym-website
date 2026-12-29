import { ArrowRight, ArrowUpRight, BicepsFlexed, CalendarDays, Calculator, Search, Utensils } from "lucide-react";
import { exercises } from "../data/exercises";

const videoExercises = exercises.filter(({ video }) => video?.trim());
const muscleCount = new Set(videoExercises.map(({ muscle }) => muscle)).size;

const shortcuts = [
  ["muscles", BicepsFlexed, "Bản đồ nhóm cơ", "Chọn vùng cơ muốn tập"],
  ["schedule", CalendarDays, "Lịch tập", "Sắp xếp buổi tập"],
  ["bmi", Calculator, "BMI & TDEE", "Tính nhu cầu calo"],
  ["thuc-don", Utensils, "Thực đơn", "Lên kế hoạch 3 bữa"],
];

function Hero({ search, onSearchChange, onSearch, onBrowseExercises }) {
  return (
    <section className="hero" id="home">
      <div className="hero-content">
        <p className="hero-label">{videoExercises.length} bài tập · {muscleCount} nhóm cơ · Video miễn phí</p>
        <h1>Khám phá bài tập.<span>Tập đúng kỹ thuật.</span></h1>
        <p className="hero-description">
          Tìm bài tập theo nhóm cơ, xem video hướng dẫn và xây dựng lịch tập của riêng bạn.
        </p>
        <form className="hero-search" role="search" onSubmit={(event) => {
          event.preventDefault();
          onSearch(search.trim());
        }}>
          <Search size={21} aria-hidden="true" />
          <input type="search" placeholder="Tìm squat, ngực, tạ đơn…" value={search}
            onChange={(event) => onSearchChange(event.target.value)} aria-label="Tìm kiếm bài tập" />
          <button type="submit">Tìm kiếm <ArrowRight size={18} /></button>
        </form>
        <a href="#exercises" className="browse-all" onClick={onBrowseExercises}>
          Xem tất cả bài tập <ArrowRight size={17} />
        </a>
      </div>
      <nav className="shortcuts" aria-label="Công cụ tập luyện">
        {shortcuts.map(([id, Icon, title, subtitle]) => (
          <a key={id} href={"#" + id}>
            <Icon size={26} aria-hidden="true" />
            <span><strong>{title}</strong>{subtitle}</span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        ))}
      </nav>
    </section>
  );
}

export default Hero;

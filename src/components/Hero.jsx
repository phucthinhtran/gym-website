import { useState } from "react";
import { ChevronLeft, ChevronRight, ArrowRight, ArrowUpRight, BicepsFlexed, CalendarDays, Calculator, Search, Utensils } from "lucide-react";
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
  const [schedule, setSchedule] = useState(false);
  const [searching, setSearching] = useState(false);

  function changeSlide() {
    setSchedule(!schedule);
    setSearching(false);
  }

  return (
    <section className="hero" id="home">
      <div className={schedule ? "stage schedule-slide" : "stage"}>
        <button className="slide-arrow prev" onClick={changeSlide} aria-label="Ảnh trước"><ChevronLeft /></button>
        <div className="hero-content">
          <div aria-live="polite">
            <p className="hero-label">{schedule ? "Lịch tập cá nhân" : videoExercises.length + " bài tập · " + muscleCount + " nhóm cơ"}</p>
            <h1>{schedule ? <>Lên <span>lịch</span><br />Tập đều đặn</> : <>Tập <span>đúng</span><br />Khỏe mỗi ngày</>}</h1>
          </div>
          <div className="hero-actions">
            <a href={schedule ? "#schedule" : "#exercises"} className="browse-all" onClick={schedule ? undefined : onBrowseExercises}>
              {schedule ? "Xem lịch tập" : "Khám phá bài tập"} <ArrowRight size={18} />
            </a>
            <button className="open-search" aria-expanded={searching} aria-label="Tìm bài tập" onClick={() => setSearching(!searching)}><Search size={21} /></button>
          </div>
          {searching && <form className="hero-search" role="search" onSubmit={(event) => {
          event.preventDefault();
          onSearch(search.trim());
        }}>
          <Search size={21} aria-hidden="true" />
          <input autoFocus type="search" placeholder="Tìm squat, ngực, tạ đơn…" value={search}
            onChange={(event) => onSearchChange(event.target.value)} aria-label="Tìm kiếm bài tập" />
          <button type="submit">Tìm kiếm <ArrowRight size={18} /></button>
          </form>}
        </div>
        <button className="slide-arrow next" onClick={changeSlide} aria-label="Ảnh sau"><ChevronRight /></button>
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

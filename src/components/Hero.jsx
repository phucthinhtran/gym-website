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
      <div className="stage">

        <div className="hero-content">
          <div key={String(schedule)} className="slide-copy" aria-live="polite">
            <p className="hero-label">{schedule ? "Lịch tập cá nhân" : videoExercises.length + " bài tập · " + muscleCount + " nhóm cơ"}</p>
            <h1>{schedule ? <>Lên <span>lịch</span><br />Tập đều đặn</> : <>Tập đúng.<br /><span>Khỏe mỗi ngày.</span></>}</h1>
            <p className="hero-intro">{schedule
              ? "Chọn bài cho từng ngày, ghi lại số hiệp và theo dõi mức tạ sau mỗi buổi."
              : "Xem kỹ thuật qua video, lên lịch tập và xây dựng thực đơn theo mục tiêu của bạn."}</p>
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
        <div className="pager">
          <button className="slide-arrow prev" onClick={changeSlide} aria-label="Nội dung trước"><ChevronLeft /></button>
          <span>0{schedule ? 2 : 1}</span>
          <i className={schedule ? "second" : ""} />
          02
          <button className="slide-arrow next" onClick={changeSlide} aria-label="Nội dung sau"><ChevronRight /></button>
        </div>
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

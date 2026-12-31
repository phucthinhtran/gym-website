import { useEffect, useRef, useState } from "react";
import { useAccount } from "../data/account";
import { normalizeSearch } from "../normalizeSearch";
import ExerciseDetail from "./ExerciseDetail";
import { exercises } from "../data/exercises";

const catalog = exercises.map((exercise) => ({
  exercise,
  equipment: exercise.equipment.split(",").map((item) => item.trim()),
  searchText: normalizeSearch(
    [exercise.name, exercise.english, exercise.muscle, exercise.equipment].join(" "),
  ),
}));

const equipmentOptions = [...new Set(catalog.flatMap((entry) => entry.equipment))]
  .sort((a, b) => a.localeCompare(b, "vi"));

function ExercisePreview({ src }) {
  const ref = useRef(null);

  useEffect(() => {
    const video = ref.current;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        video.play().catch(() => {
          // Mobile browsers can block autoplay. The detail player has controls.
        });
      } else {
        video.pause();
      }
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video ref={ref} src={src} className="exercise-video" muted loop playsInline preload="none" />
  );
}

function ExerciseList({
  selectedMuscle,
  onSelectMuscle,
  onScheduleExercise,
  selectedExercise,
  onSelectExercise,
  query,
  onQueryChange, savedOnly, onSavedOnly,
  equipment,
  onSelectEquipment,
  onWorkoutSaved,
}) {
  const storage = useAccount();
  const [favorites, setFavorites] = useState(() => {
    try {
      const ids = JSON.parse(storage.getItem("gymatlas-favorites") || "[]");
      return new Set(ids);
    } catch {
      return new Set();
    }
  });
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [expanded, setExpanded] = useState(false);

  async function toggleFavorite(id) {
    const next = new Set(favorites);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSaving(true);
    setFailed(false);
    try {
      await storage.setItem("gymatlas-favorites", JSON.stringify([...next]));
      setFavorites(next);
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  function resetFilters() {
    onQueryChange("");
    onSelectEquipment("");
    onSelectMuscle("Tất cả");
    onSavedOnly(false);
    setExpanded(false);
  }

  const muscles = [
    "Tất cả",
    "Ngực",
    "Lưng",
    "Vai",
    "Tay",
    "Chân",
    "Bụng",
    "Mông",
  ];

  const terms = normalizeSearch(query).split(/\s+/).filter(Boolean);
  const filteredExercises = catalog.filter(
    (entry) =>
      (selectedMuscle === "Tất cả" || entry.exercise.muscle === selectedMuscle) &&
      (!savedOnly || favorites.has(entry.exercise.id)) &&
      (!equipment || entry.equipment.includes(equipment)) &&
      terms.every((term) => entry.searchText.includes(term)),
  );

  if (selectedExercise) {
    return (
      <div id="exercises">
        <ExerciseDetail
          key={selectedExercise.id}
          exercise={selectedExercise}
          exercises={exercises}
          onBack={() => {
            onSelectExercise(null);
            document.getElementById("exercises")?.scrollIntoView({ behavior: "instant" });
          }}
          onSelectExercise={onSelectExercise}
          onScheduleExercise={onScheduleExercise}
          onWorkoutSaved={onWorkoutSaved}
        />
      </div>
    );
  }

  return (
    <section className="exercises-section" id="exercises">
      <div className="section-heading">
        <p className="eyebrow">THƯ VIỆN GYM</p>
        <h2>
          KHÁM PHÁ <span>BÀI TẬP</span>
        </h2>
        <p>Tìm theo tên tiếng Việt, tiếng Anh hoặc dụng cụ. Nhấn trái tim để lưu bài tập.</p>
      </div>

      <div className="exercise-filters">
        {muscles.map((muscle) => (
          <button
            key={muscle}
            className={selectedMuscle === muscle ? "active" : ""}
            aria-pressed={selectedMuscle === muscle}
            onClick={() => onSelectMuscle(muscle)}
          >
            {muscle}
          </button>
        ))}
      </div>

      <div className="exercise-tools">
        <input type="search" placeholder="Tìm bài tập, ví dụ squat…" aria-label="Tìm trong thư viện"
          value={query} onChange={event => onQueryChange(event.target.value)} />
        <label>
          Dụng cụ
          <select value={equipment} onChange={(event) => onSelectEquipment(event.target.value)}>
            <option value="">Tất cả dụng cụ</option>
            {equipmentOptions.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <button className="library-pill" aria-pressed={savedOnly} onClick={() => onSavedOnly(!savedOnly)}>
          ♥ Yêu thích ({favorites.size})
        </button>
      </div>
      {failed && <p role="alert">Chưa lưu được thay đổi. Hãy tải lại trang và thử lại.</p>}
      <div className="library-results">
        {(query || equipment || savedOnly || selectedMuscle !== "Tất cả") &&
          <button onClick={resetFilters}>Xóa bộ lọc</button>}
        <p role="status">
          {filteredExercises.length ? `${filteredExercises.length} bài tập` : savedOnly && !favorites.size ? "Bạn chưa lưu bài tập nào." : "Không tìm thấy bài tập."}
        </p>
      </div>

      <div className="exercise-grid">
        {filteredExercises.slice(0, expanded ? undefined : 6).map(({ exercise }) => (
          <div className="library-item" key={exercise.id}>
          <article
            className="exercise-card"
            role="button"
            tabIndex={0}
            onClick={() => onSelectExercise(exercise)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelectExercise(exercise);
              }
            }}
          >
            <ExercisePreview src={exercise.video} />
            <div className="exercise-info">
              <span className="exercise-tag">{exercise.muscle}</span>

              <h3>{exercise.name}</h3>
              <p className="exercise-summary">{exercise.technique || exercise.description}</p>

              <p>Dụng cụ: {exercise.equipment}</p>
              <p>Độ khó: {exercise.level}</p>
            </div>
          </article>
          <button className="save-exercise" disabled={saving}
            aria-label={`Yêu thích ${exercise.name}`} aria-pressed={favorites.has(exercise.id)}
            onClick={() => toggleFavorite(exercise.id)}>
            <svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" fill={favorites.has(exercise.id) ? "currentColor" : "none"} aria-hidden="true">
              <path d="M12 21 4 13C-3 6 6 -1 12 6 18 -1 27 6 20 13Z" />
            </svg>
          </button>
          </div>
        ))}
      </div>
      {filteredExercises.length > 6 && (
        <button className="library-pill library-expand" aria-expanded={expanded} onClick={() => {
          setExpanded(!expanded);
          if (expanded) document.getElementById("exercises")?.scrollIntoView({ behavior: "instant" });
        }}>
          {expanded ? "Thu gọn ↑" : `Xem thêm ${filteredExercises.length - 6} bài tập ↓`}
        </button>
      )}
    </section>
  );
}

export default ExerciseList;

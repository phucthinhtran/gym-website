import { useAccount } from "./data/account";
import { useCallback, useState } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Coaching from "./components/Coaching";
import ExerciseList from "./components/ExerciseList";
import MuscleAnatomy from "./components/MuscleAnatomy";
import BmiCalculator from "./components/BmiCalculator";
import WorkoutSchedule from "./components/WorkoutSchedule";
import WorkoutHistory from "./components/WorkoutHistory";
import { readWorkoutLogs } from "./data/workoutLogs";

import "./App.css";

function App() {
  const storage = useAccount();
  const [selectedMuscle, setSelectedMuscle] = useState("Tất cả");
  const [scheduledExerciseId, setScheduledExerciseId] = useState("");
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [savedOnly, setSavedOnly] = useState(false);
  const [query, setQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [equipment, setEquipment] = useState("");
  const [workoutHistory, setWorkoutHistory] = useState(() => {
    try {
      return { records: readWorkoutLogs(storage), error: false };
    } catch {
      return { records: [], error: true };
    }
  });

  function searchExercises(keyword) {
    setSavedOnly(false);
    setQuery(keyword);
    setEquipment("");
    setSelectedMuscle("Tất cả");
    setSelectedExercise(null);
    document.getElementById("exercises")?.scrollIntoView({ behavior: "instant" });
  }

  const selectMuscle = useCallback((muscle) => {
    setSelectedMuscle(muscle);
    setSelectedExercise(null);
  }, []);

  function handleWorkoutSaved(records) {
    setWorkoutHistory({ records, error: false });
  }

  return (
    <>
      <Navbar onBrowseExercises={() => searchExercises("")} />
      <Hero
        search={searchInput}
        onSearchChange={setSearchInput}
        onSearch={searchExercises}
        onBrowseExercises={() => searchExercises("")}
      />

      <Coaching />
      <MuscleAnatomy onSelectMuscle={(muscle) => { setSavedOnly(false); setEquipment(""); setQuery(""); selectMuscle(muscle); }} />

      <ExerciseList
        selectedMuscle={selectedMuscle}
        onSelectMuscle={selectMuscle}
        onScheduleExercise={setScheduledExerciseId}
        selectedExercise={selectedExercise}
        onSelectExercise={setSelectedExercise}
        query={query}
        savedOnly={savedOnly}
        onSavedOnly={setSavedOnly}
        onQueryChange={(value) => { setQuery(value); setSearchInput(value); }}
        equipment={equipment}
        onSelectEquipment={setEquipment}
        onWorkoutSaved={handleWorkoutSaved}
      />
      <WorkoutSchedule
        exerciseId={scheduledExerciseId}
        onSelectExercise={setScheduledExerciseId}
      />
      <WorkoutHistory {...workoutHistory} onWorkoutSaved={handleWorkoutSaved} />
      <BmiCalculator />
      <footer className="site-footer">
        <a className="logo" href="#home"><span>GYM <span className="logo-accent">ATLAS</span></span></a>
        <nav aria-label="Cuối trang"><a href="#home">Về đầu trang ↑</a><a href="#dich-vu">Dịch vụ</a><a href="#muscles">Nhóm cơ</a><a href="#schedule">Lịch tập</a><a href="#workout-history">Nhật ký</a></nav>
      </footer>
    </>
  );
}
export default App;

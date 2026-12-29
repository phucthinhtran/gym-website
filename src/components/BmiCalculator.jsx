import FoodCalories from "./FoodCalories";
import { useState } from "react";
import "./BmiCalculator.css";

const bmiFormat = new Intl.NumberFormat("vi-VN", {
  maximumFractionDigits: 2,
});

function getBmiCategory(bmi) {
  if (bmi < 18.5) return "Thiếu cân";
  if (bmi < 25) return "Cân nặng khỏe mạnh";
  if (bmi < 30) return "Thừa cân";
  return "Béo phì";
}

const calories = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 });

function getTargets({ tdee, bmi }) {
  const adjustment = Math.round(tdee / 10);
  return {
    maintain: tdee,
    loss: bmi >= 18.5 && tdee - adjustment >= 1200 ? tdee - adjustment : null,
    gain: tdee + adjustment,
    adjustment,
  };
}

function CalorieGoals({ targets }) {
  const { loss, gain, adjustment } = targets;

  return (
    <>
      <div className="calorie-goals">
        <div>
          <h3>Giảm cân</h3>
          {loss ? (
            <>
              <b>{calories.format(loss)} kcal/ngày</b>
              <span>Thâm hụt {calories.format(adjustment)} kcal/ngày</span>
            </>
          ) : (
            <span>Hãy hỏi chuyên gia dinh dưỡng trước khi giảm lượng calo.</span>
          )}
        </div>
        <div>
          <h3>Tăng cân</h3>
          <b>{calories.format(gain)} kcal/ngày</b>
          <span>Ăn dư {calories.format(adjustment)} kcal/ngày</span>
        </div>
      </div>
      <small>
        Các mức ăn tham khảo chênh lệch khoảng 10% so với TDEE.
        Theo dõi cân nặng trung bình trong 2–3 tuần để điều chỉnh.
      </small>
    </>
  );
}

function TdeeFields() {
  return (
    <>
      <label>
        Tuổi (năm)
        <input name="age" type="number" min="18" max="120" placeholder="25" required />
      </label>
      <label>
        Giới tính
        <select name="sex" defaultValue="" required>
          <option value="" disabled>Chọn giới tính</option>
          <option value="male">Nam</option>
          <option value="female">Nữ</option>
        </select>
      </label>
      <label className="activity-level">
        Mức vận động
        <select name="activity" defaultValue="" required>
          <option value="" disabled>Chọn mức vận động</option>
          <option value="1.2">Ít vận động</option>
          <option value="1.375">Nhẹ (1–3 buổi/tuần)</option>
          <option value="1.55">Vừa (3–5 buổi/tuần)</option>
          <option value="1.725">Nặng (6–7 buổi/tuần)</option>
          <option value="1.9">Rất nặng (lao động nặng và tập luyện)</option>
        </select>
      </label>
    </>
  );
}

export default function BmiCalculator() {
  const [isTdee, setIsTdee] = useState(false);
  const [result, setResult] = useState(null);

  const targets = result?.targets;

  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const height = Number(formData.get("height"));
    const weight = Number(formData.get("weight"));
    const bmi = weight / (height / 100) ** 2;
    if (isTdee) {
      const age = Number(formData.get("age"));
      const offset = formData.get("sex") === "male" ? 5 : -161;
      const bmr = 10 * weight + 6.25 * height - 5 * age + offset;
      if (bmr <= 0) {
        setResult({ error: "Hãy kiểm tra lại tuổi, chiều cao và cân nặng." });
        return;
      }
      const tdee = Math.round(bmr * Number(formData.get("activity")));
      setResult({ bmr, tdee, targets: getTargets({ tdee, bmi }) });
      return;
    }


    if (height <= 0 || weight <= 0 || !Number.isFinite(bmi) || bmi <= 0) {
      setResult({ error: "Hãy nhập chiều cao và cân nặng hợp lệ." });
      return;
    }

    setResult({ bmi, category: getBmiCategory(bmi) });
  }

  return (
    <section className="bmi-section" id="bmi" aria-labelledby="bmi-title">
      <div className="bmi-card">
        <div className="calculator-switch" role="group" aria-label="Chọn công cụ">
          {["BMI", "TDEE"].map((mode) => (
            <button
              key={mode}
              type="button"
              aria-pressed={isTdee === (mode === "TDEE")}
              onClick={() => {
                setIsTdee(mode === "TDEE");
                setResult(null);
              }}
            >
              {mode}
            </button>
          ))}
        </div>
        <h2 id="bmi-title">{isTdee ? "Tính TDEE" : "Tính chỉ số BMI"}</h2>
        <p>
          {isTdee
            ? "Ước tính lượng calo cần mỗi ngày để duy trì cân nặng theo công thức Mifflin–St Jeor cho người từ 18 tuổi."
            : "Phân loại tham khảo theo CDC dành cho người từ 20 tuổi."}
        </p>

        <form
          className={isTdee ? "bmi-form tdee-form" : "bmi-form"}
          onSubmit={handleSubmit}
          onChange={() => setResult(null)}
        >
          <label>
            Chiều cao (cm)
            <input name="height" type="number" min={isTdee ? 50 : 0} max={isTdee ? 300 : undefined} step="any" placeholder="170" required />
          </label>
          <label>
            Cân nặng (kg)
            <input name="weight" type="number" min={isTdee ? 10 : 0} max={isTdee ? 700 : undefined} step="any" placeholder="65" required />
          </label>
          {isTdee && <TdeeFields />}
          <button className="primary-button" type="submit">
            {isTdee ? "Tính TDEE" : "Tính BMI"}
          </button>
        </form>

        <div role="status">
          {result?.error && <p className="bmi-result">{result.error}</p>}
          {result?.tdee && (
            <div className="bmi-result tdee-result">
              <span>Năng lượng duy trì cân nặng (TDEE)</span>
              <strong>{calories.format(result.tdee)} kcal/ngày</strong>
              <span>Chuyển hóa cơ bản (BMR) · {calories.format(result.bmr)} kcal/ngày</span>
              <CalorieGoals targets={targets} />
              <a href="#thuc-don" className="food-link">Lập thực đơn 3 bữa ↓</a>
              <a href="#mon-an" className="food-link">Tra calo món ăn ↓</a>
            </div>
          )}
          {!isTdee && result?.bmi && (
            <p className="bmi-result">
              <strong>BMI {bmiFormat.format(result.bmi)} kg/m²</strong>
              <span>{result.category}</span>
            </p>
          )}
        </div>
      </div>

      <FoodCalories targets={targets} />
    </section>
  );
}

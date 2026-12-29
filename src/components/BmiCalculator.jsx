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

  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const height = Number(formData.get("height"));
    const weight = Number(formData.get("weight"));
    if (isTdee) {
      const age = Number(formData.get("age"));
      const offset = formData.get("sex") === "male" ? 5 : -161;
      const bmr = 10 * weight + 6.25 * height - 5 * age + offset;
      if (bmr <= 0) {
        setResult({ error: "Hãy kiểm tra lại tuổi, chiều cao và cân nặng." });
        return;
      }
      setResult({ bmr, tdee: bmr * Number(formData.get("activity")) });
      return;
    }

    const bmi = weight / (height / 100) ** 2;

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
            </div>
          )}
          {result?.bmi && (
            <p className="bmi-result">
              <strong>BMI {bmiFormat.format(result.bmi)} kg/m²</strong>
              <span>{result.category}</span>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

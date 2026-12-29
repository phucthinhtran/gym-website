import { useState } from "react";
import { foods, calories, macros } from "../data/foods";
import "./MealPlan.css";

const meals = ["Sáng", "Trưa", "Tối"];
const sample = {
  Sáng: { "Khoai lang luộc": 250, "Trứng gà": 2, "Lạc rang khô": 20, "Dưa chuột": 100, "Chuối": 100 },
  Trưa: { "Cơm trắng": 250, "Thịt gà · ức bỏ da": 150, "Rau muống": 200, "Dầu ăn": 10 },
  Tối: { "Cơm trắng": 200, "Cá rô phi": 150, "Đậu phụ thường": 100, "Bắp cải": 200, "Dầu ăn": 10 },
};
const format = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 2 });
const byName = new Map(foods.map((food) => [food.name, food]));

function nutrition(entries) {
  const totals = { carb: 0, protein: 0, fat: 0 };
  for (const [name, quantity] of entries) {
    const food = byName.get(name);
    for (const key of Object.keys(macros)) {
      totals[key] += food[key] * quantity / food.amount;
    }
  }
  return { ...totals, kcal: calories(totals) };
}

function summary(values) {
  return (
    <>
      {format.format(values.kcal)} kcal
      <span className="meal-macros">
        {Object.entries(macros).map(([key, label]) => (
          <span key={key}>{label} {format.format(values[key])} g</span>
        ))}
      </span>
    </>
  );
}

export default function MealPlan({ targets }) {
  const [plan, setPlan] = useState(sample);
  const [goal, setGoal] = useState("maintain");
  const [proteinGoal, setProteinGoal] = useState("");
  const day = nutrition(meals.flatMap((meal) => Object.entries(plan[meal])));
  const selected = targets?.[goal] ? goal : "maintain";
  const difference = targets?.[selected] - day.kcal;

  function change(meal, name, quantity) {
    const items = { ...plan[meal] };
    if (quantity === null) delete items[name];
    else items[name] = quantity;
    setPlan({ ...plan, [meal]: items });
  }

  return (
    <section className="bmi-card meal-plan" id="thuc-don" aria-labelledby="meal-title">
      <h2 id="meal-title">Thực đơn 3 bữa</h2>
      <p>Chỉnh thực đơn mẫu cho học viên. Cân thịt, cá, rau khi còn sống và cơm khi đã nấu chín.</p>
      <p className="macro-formula">
        1 g carb = 4 kcal · 1 g đạm = 4 kcal · 1 g fat = 9 kcal
      </p>
      <label>Học viên
        <input placeholder="Tên học viên" />
      </label>
      {targets ? (
        <label>Mục tiêu năng lượng
          <select value={selected} onChange={(event) => setGoal(event.target.value)}>
            <option value="maintain">Duy trì · {targets.maintain} kcal</option>
            {targets.loss && <option value="loss">Giảm cân · {targets.loss} kcal</option>}
            <option value="gain">Tăng cân · {targets.gain} kcal</option>
          </select>
        </label>
      ) : <a href="#bmi">Tính TDEE để so sánh với mục tiêu năng lượng</a>}
      <label>Mục tiêu đạm (g/ngày, tùy chọn)
        <input type="number" min="0" step="any" value={proteinGoal}
          onChange={(event) => setProteinGoal(event.target.value)} />
      </label>
      {meals.map((meal) => (
        <section key={meal} aria-label={"Bữa " + meal}>
          <h3>{meal} <span>{summary(nutrition(Object.entries(plan[meal])))}</span></h3>
          {Object.entries(plan[meal]).map(([name, quantity]) => {
            const food = byName.get(name);
            return (
              <div className="meal-item" key={name}>
                <div>{name}<small>{summary(nutrition([[name, quantity]]))}</small></div>
                <input type="number" min="0" step="any" value={quantity}
                  aria-label={name + " (" + food.unit + ")"}
                  onChange={(event) => {
                    const value = event.target.value;
                    change(meal, name, value === "" ? "" : Math.max(0, Number(value)));
                  }} />
                <span>{food.unit}</span>
                <button type="button" aria-label={"Xóa " + name}
                  onClick={() => change(meal, name, null)}>×</button>
              </div>
            );
          })}
          <select aria-label={"Thêm món bữa " + meal} value=""
            onChange={(event) => {
              const food = byName.get(event.target.value);
              change(meal, food.name, food.amount);
            }}>
            <option value="" disabled>+ Thêm món</option>
            {foods.map(({ name, portion }) => (
              <option key={name} value={name} disabled={name in plan[meal]}>{name} · {portion}</option>
            ))}
          </select>
        </section>
      ))}
      <div className="meal-total" role="status">
        <strong>Cả ngày · {summary(day)}</strong>
        {targets && <div>{difference === 0 ? "Đạt mục tiêu năng lượng" :
          (difference > 0 ? "Còn thiếu " : "Vượt ") + format.format(Math.abs(difference)) + " kcal"}</div>}
        {proteinGoal > 0 && <div>Đạm · {format.format(day.protein)} / {format.format(proteinGoal)} g</div>}
      </div>
      <small>Thực đơn chỉ có trong phiên này. Tải lại trang sẽ khôi phục mẫu.</small>
      <a href="#mon-an">Tra khẩu phần và dinh dưỡng ↓</a>
    </section>
  );
}

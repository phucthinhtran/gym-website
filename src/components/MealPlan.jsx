import { useAccount } from "../data/account";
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

const prefix = "gymatlas:meal:v1:";

function listStudents(storage) {
  try {
    return storage.keys()
      .filter((key) => key.startsWith(prefix))
      .map((key) => key.slice(prefix.length))
      .sort((a, b) => a.localeCompare(b, "vi"));
  } catch {
    return [];
  }
}

export default function MealPlan({ targets: latest }) {
  const storage = useAccount();
  const [students, setStudents] = useState(() => listStudents(storage));
  const [student, setStudent] = useState("");
  const [name, setName] = useState("");
  const [snapshot, setSnapshot] = useState("");
  const [message, setMessage] = useState("");
  const [savedTargets, setSavedTargets] = useState(null);
  const [previousCalculation, setPreviousCalculation] = useState(null);
  const newTargets = latest === previousCalculation ? null : latest;
  const targets = student ? savedTargets : newTargets;
  const [plan, setPlan] = useState(sample);
  const [goal, setGoal] = useState("maintain");
  const [proteinGoal, setProteinGoal] = useState("");
  const day = nutrition(meals.flatMap((meal) => Object.entries(plan[meal])));
  const selected = targets?.[goal] ? goal : "maintain";
  const difference = targets?.[selected] - day.kcal;

  const record = JSON.stringify({ plan, goal: selected, proteinGoal, targets });
  const dirty = student ? snapshot !== record : Boolean(name || plan !== sample || proteinGoal || goal !== "maintain");

  async function save() {
    const label = name.trim().normalize("NFC");
    if (!label) return setMessage("Hãy nhập tên học viên.");
    if (proteinGoal < 0 || meals.some((meal) => Object.values(plan[meal]).includes(""))) {
      return setMessage("Kiểm tra lại mục tiêu đạm và các khẩu phần còn trống.");
    }
    try {
      const current = storage.getItem(prefix + label);
      if (student ? current !== snapshot : current !== null) {
        setStudents(listStudents(storage));
        setMessage(student ? "Dữ liệu đã thay đổi ở tab khác. Hãy mở lại bản đã lưu." :
          "Tên đã tồn tại. Chọn học viên đã lưu hoặc thêm mã để phân biệt.");
        return;
      }
      await storage.setItem(prefix + label, record);
      setStudents(listStudents(storage));
      setName(label);
      setStudent(label);
      setSavedTargets(targets);
      setSnapshot(record);
      setMessage("");
    } catch {
      setMessage("Không lưu được. Hãy tải lại trang và thử lại.");
    }
  }

  function openStudent(label) {
    if (dirty && !window.confirm("Bỏ các thay đổi chưa lưu?")) return;
    try {
      const raw = label ? storage.getItem(prefix + label) : "";
      const data = label ? JSON.parse(raw) : { plan: sample, proteinGoal: "", goal: "maintain", targets: null };
      for (const meal of meals) {
        for (const [food, amount] of Object.entries(data.plan[meal])) {
          if (!byName.has(food) || !Number.isFinite(amount) || amount < 0) {
            throw new Error("Invalid portion");
          }
        }
      }
      setPreviousCalculation(latest);
      setStudent(label);
      setName(label);
      setPlan(data.plan);
      setGoal(data.goal);
      setSavedTargets(data.targets);
      setProteinGoal(data.proteinGoal);
      setSnapshot(raw);
      setMessage("");
    } catch {
      setMessage("Không đọc được thực đơn đã chọn.");
    }
  }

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
        1 g carb = 4 kcal<br />
        1 g đạm = 4 kcal<br />
        1 g fat = 9 kcal
      </p>
      <label>Thực đơn đã lưu
        <select value={student} onChange={(event) => openStudent(event.target.value)}>
          <option value="">+ Học viên mới</option>
          {students.map((label) => <option key={label}>{label}</option>)}
        </select>
      </label>
      {!student && (
        <label>Học viên
          <input placeholder="Tên học viên" value={name} onChange={(event) => setName(event.target.value)} />
        </label>
      )}
      {student && latest && (
        <button type="button" onClick={() => setSavedTargets(latest)}>
          Áp dụng TDEE vừa tính ({latest.maintain} kcal) cho {student}
        </button>
      )}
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
      <button type="button" className="save-plan" onClick={save}>
        {student ? "Cập nhật thực đơn" : "Lưu thực đơn"}
      </button>
      {student && <button type="button" onClick={() => openStudent("")}>+ Học viên mới</button>}
      <p role="status">{message || (dirty ? "Có thay đổi chưa lưu." : student && "Đã lưu thực đơn của " + student + ".")}</p>
      <small>{storage.user ? "Thực đơn được lưu vào tài khoản." : "Thực đơn được lưu riêng trên trình duyệt này. Xóa dữ liệu trang web sẽ xóa các bản đã lưu."}</small>
      <a href="#mon-an">Tra khẩu phần và dinh dưỡng ↓</a>
    </section>
  );
}

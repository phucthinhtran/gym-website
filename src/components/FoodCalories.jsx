import { useState } from "react";
import { normalizeSearch } from "../normalizeSearch";
import "./FoodCalories.css";

import { foods, calories, macros } from "../data/foods";
import MealPlan from "./MealPlan";

export default function FoodCalories({ targets }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const columns = Object.entries(macros).filter(([key]) => !filter || key === filter);
  const terms = normalizeSearch(query).replace(/\blon\b/g, "heo").trim().split(/\s+/);
  const matches = foods.filter((food) => {
    if (filter && !food[filter]) return false;
    const normalized = normalizeSearch(food.name);
    return terms.every((term) => normalized.includes(term));
  });

  if (filter) matches.sort((a, b) => b[filter] - a[filter]);

  return (
    <>
      <MealPlan targets={targets} />
      <section id="mon-an" className="bmi-card food-calories" aria-labelledby="food-title">
        <h2 id="food-title">Dinh dưỡng trong mâm cơm Việt</h2>
        <p>
          Cân thịt, cá và hải sản trước khi nấu, chỉ tính phần ăn được.
          Một bát cơm nhỏ ở đây tương đương 100 g cơm chín.
        </p>
        <input
          type="search"
          aria-label="Tìm món ăn"
          placeholder="Tìm món ăn, ví dụ thịt heo, cơm…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className="macro-filter" role="group" aria-label="Lọc chất dinh dưỡng">
          {Object.entries({ "": "Tất cả", ...macros }).map(([key, label]) => (
            <button key={key} type="button" aria-pressed={filter === key}
              onClick={() => setFilter(key)}>{label}</button>
          ))}
        </div>
        {filter && <small>Xếp từ cao đến thấp theo lượng {macros[filter].toLowerCase()} trong mỗi khẩu phần.</small>}
        <table>
          <thead>
            <tr>
              <th>Món ăn</th>
              {columns.map(([key, label]) => <th key={key}>{label} (g)</th>)}
              <th>kcal</th>
            </tr>
          </thead>
          <tbody>
            {matches.map((food) => (
              <tr key={food.name}>
                <th scope="row">{food.name}<small>{food.portion}</small></th>
                {columns.map(([key]) => (
                  <td key={key}>{food[key].toLocaleString("vi-VN")}</td>
                ))}
                <td>{calories(food)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!matches.length && <p role="status">Không có món phù hợp. Thử đổi tên hoặc bộ lọc.</p>}
        <small>
          Số liệu ước tính theo <a href="https://fdc.nal.usda.gov/">USDA FoodData Central</a>.
          Kcal tính theo công thức 4–4–9, làm tròn sau khi cộng từng khẩu phần. Tính riêng dầu, đường và gia vị khi chế biến.
        </small>
      </section>
    </>
  );
}

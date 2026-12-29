import { useState } from "react";
import { normalizeSearch } from "../normalizeSearch";
import "./FoodCalories.css";

import { foods } from "../data/foods";
import MealPlan from "./MealPlan";

export default function FoodCalories({ targets }) {
  const [query, setQuery] = useState("");
  const terms = normalizeSearch(query).replace(/\blon\b/g, "heo").trim().split(/\s+/);
  const matches = foods.filter(({ name }) => {
    const normalized = normalizeSearch(name);
    return terms.every((term) => normalized.includes(term));
  });

  return (
    <>
      <MealPlan targets={targets} />
      <section id="mon-an" className="bmi-card food-calories" aria-labelledby="food-title">
        <h2 id="food-title">Calo và đạm trong mâm cơm Việt</h2>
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
        <table>
          <thead>
            <tr><th>Món ăn</th><th>Khẩu phần</th><th>kcal</th><th>Đạm (g)</th></tr>
          </thead>
          <tbody>
            {matches.map(({ name, portion, kcal, protein }) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>{portion}</td>
                <td>{kcal}</td>
                <td>{protein.toLocaleString("vi-VN")}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!matches.length && <p role="status">Chưa có món này. Hãy thử tên khác.</p>}
        <small>
          Số liệu ước tính theo <a href="https://fdc.nal.usda.gov/">USDA FoodData Central</a>.
          Lượng calo thay đổi theo tỷ lệ mỡ và khẩu phần thực tế. Tính riêng dầu, đường và gia vị khi chế biến.
        </small>
      </section>
    </>
  );
}

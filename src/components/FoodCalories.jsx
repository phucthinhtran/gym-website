import { useState } from "react";
import { normalizeSearch } from "../normalizeSearch";
import "./FoodCalories.css";

const foods = [
  ["Cơm trắng", "1 bát nhỏ (100 g chín)", 130],
  ["Thịt gà · ức bỏ da", "100 g sống", 120],
  ["Thịt gà · đùi bỏ da", "100 g sống", 121],
  ["Thịt heo · thăn nội", "100 g sống", 120],
  ["Thịt heo · ba chỉ", "100 g sống", 518],
  ["Thịt bò xay 10% mỡ", "100 g sống", 176],
  ["Thịt vịt bỏ da", "100 g sống", 135],
  ["Cá rô phi", "100 g sống", 96],
  ["Cá chép", "100 g sống", 127],
  ["Tôm bóc vỏ", "100 g sống", 85],
  ["Mực", "100 g sống", 92],
  ["Trứng gà", "1 quả (50 g bỏ vỏ)", 72],
  ["Đậu phụ thường", "100 g chưa chiên", 76],
  ["Cơm gạo lứt", "1 bát nhỏ (100 g chín)", 123],
  ["Bún gạo", "100 g chín", 109],
  ["Khoai lang luộc", "100 g chín", 76],
  ["Rau muống", "100 g sống", 19],
  ["Bắp cải", "100 g sống", 25],
  ["Cải thìa", "100 g sống", 13],
  ["Bí đỏ", "100 g sống", 26],
  ["Cà rốt", "100 g sống", 41],
  ["Cà chua", "100 g sống", 18],
  ["Dưa chuột", "100 g sống", 15],
  ["Lạc rang khô", "20 g", 117],
  ["Dầu ăn", "1 thìa cà phê (5 ml)", 40],
  ["Nước mắm", "1 thìa canh (15 ml)", 6],
];

export default function FoodCalories() {
  const [query, setQuery] = useState("");
  const terms = normalizeSearch(query).replace(/\blon\b/g, "heo").trim().split(/\s+/);
  const matches = foods.filter(([name]) => {
    const normalized = normalizeSearch(name);
    return terms.every((term) => normalized.includes(term));
  });

  return (
    <section id="mon-an" className="bmi-card food-calories" aria-labelledby="food-title">
      <h2 id="food-title">Calo trong mâm cơm Việt</h2>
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
          <tr><th>Món ăn</th><th>Khẩu phần</th><th>kcal</th></tr>
        </thead>
        <tbody>
          {matches.map(([name, portion, kcal]) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              <td>{portion}</td>
              <td>{kcal}</td>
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
  );
}

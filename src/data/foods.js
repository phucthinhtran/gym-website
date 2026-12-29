export const foods = [
  { name: "Cơm trắng", portion: "1 bát nhỏ (100 g chín)", carb: 28.2, fat: 0.3, protein: 2.7, amount: 100, unit: "g" },
  { name: "Thịt gà · ức bỏ da", portion: "100 g sống", carb: 0, fat: 2.6, protein: 22.5, amount: 100, unit: "g" },
  { name: "Thịt gà · đùi bỏ da", portion: "100 g sống", carb: 0, fat: 4.1, protein: 19.7, amount: 100, unit: "g" },
  { name: "Thịt heo · thăn nội", portion: "100 g sống", carb: 0, fat: 3.5, protein: 20.7, amount: 100, unit: "g" },
  { name: "Thịt heo · ba chỉ", portion: "100 g sống", carb: 0, fat: 53, protein: 9.3, amount: 100, unit: "g" },
  { name: "Thịt bò xay 10% mỡ", portion: "100 g sống", carb: 0, fat: 10, protein: 20, amount: 100, unit: "g" },
  { name: "Thịt vịt bỏ da", portion: "100 g sống", carb: 0, fat: 6, protein: 18.3, amount: 100, unit: "g" },
  { name: "Cá rô phi", portion: "100 g sống", carb: 0, fat: 1.7, protein: 20.1, amount: 100, unit: "g" },
  { name: "Cá chép", portion: "100 g sống", carb: 0, fat: 5.6, protein: 17.8, amount: 100, unit: "g" },
  { name: "Tôm bóc vỏ", portion: "100 g sống", carb: 0.2, fat: 0.5, protein: 20.1, amount: 100, unit: "g" },
  { name: "Mực", portion: "100 g sống", carb: 3.1, fat: 1.4, protein: 15.6, amount: 100, unit: "g" },
  { name: "Trứng gà", portion: "1 quả (50 g bỏ vỏ)", carb: 0.4, fat: 4.8, protein: 6.3, amount: 1, unit: "quả" },
  { name: "Đậu phụ thường", portion: "100 g chưa chiên", carb: 1.9, fat: 4.8, protein: 8.1, amount: 100, unit: "g" },
  { name: "Cơm gạo lứt", portion: "1 bát nhỏ (100 g chín)", carb: 25.6, fat: 1, protein: 2.7, amount: 100, unit: "g" },
  { name: "Bún gạo", portion: "100 g chín", carb: 24.9, fat: 0.2, protein: 1.8, amount: 100, unit: "g" },
  { name: "Khoai lang luộc", portion: "100 g chín", carb: 17.7, fat: 0.1, protein: 1.4, amount: 100, unit: "g" },
  { name: "Chuối", portion: "100 g bỏ vỏ", carb: 22.8, fat: 0.3, protein: 1.1, amount: 100, unit: "g" },
  { name: "Rau muống", portion: "100 g sống", carb: 3.1, fat: 0.2, protein: 2.6, amount: 100, unit: "g" },
  { name: "Bắp cải", portion: "100 g sống", carb: 5.8, fat: 0.1, protein: 1.3, amount: 100, unit: "g" },
  { name: "Cải thìa", portion: "100 g sống", carb: 2.2, fat: 0.2, protein: 1.5, amount: 100, unit: "g" },
  { name: "Bí đỏ", portion: "100 g sống", carb: 6.5, fat: 0.1, protein: 1, amount: 100, unit: "g" },
  { name: "Cà rốt", portion: "100 g sống", carb: 9.6, fat: 0.2, protein: 0.9, amount: 100, unit: "g" },
  { name: "Cà chua", portion: "100 g sống", carb: 3.9, fat: 0.2, protein: 0.9, amount: 100, unit: "g" },
  { name: "Dưa chuột", portion: "100 g sống", carb: 3.6, fat: 0.1, protein: 0.7, amount: 100, unit: "g" },
  { name: "Lạc rang khô", portion: "20 g", carb: 4.3, fat: 9.9, protein: 4.9, amount: 20, unit: "g" },
  { name: "Dầu ăn", portion: "1 thìa cà phê (5 ml)", carb: 0, fat: 4.5, protein: 0, amount: 5, unit: "ml" },
  { name: "Nước mắm", portion: "1 thìa canh (15 ml)", carb: 0.7, fat: 0, protein: 0.9, amount: 15, unit: "ml" },
];

export const macros = { carb: "Carb", protein: "Đạm", fat: "Fat" };

export function calories({ carb, protein, fat }) {
  return Math.round(4 * carb + 4 * protein + 9 * fat + 1e-9);
}

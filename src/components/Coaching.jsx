import { useState } from "react";
import { Check, Copy, Dumbbell, Phone, Video } from "lucide-react";
import "./Coaching.css";

const phone = "0794215565";
const services = [
  {
    title: "Coaching trực tuyến",
    icon: Video,
    text: "Tập tại nhà hoặc phòng gym bạn chọn. Trao đổi từ xa với huấn luyện viên về lịch tập, kỹ thuật và tiến độ.",
  },
  {
    title: "Coaching trực tiếp",
    icon: Dumbbell,
    text: "Tập cùng huấn luyện viên tại phòng gym để được chỉnh tư thế ngay trong buổi tập. Gọi để trao đổi địa điểm và giờ tập.",
  },
];

export default function Coaching() {
  const [notice, setNotice] = useState("");

  async function copyPhone() {
    try {
      await navigator.clipboard.writeText(phone);
      setNotice("Đã sao chép số điện thoại.");
    } catch {
      setNotice("Hãy chọn số điện thoại bên cạnh để sao chép thủ công.");
    }
  }

  return (
    <section className="coaching" id="dich-vu" aria-labelledby="coaching-title">
      <p className="eyebrow">DỊCH VỤ</p>
      <h2 id="coaching-title">Tập cùng huấn luyện viên</h2>
      <div className="coaching-options">
        {services.map(({ title, icon: Icon, text }) => (
          <article key={title}>
            <Icon size={32} aria-hidden="true" />
            <h3>{title}</h3>
            <p>{text}</p>
            <a href={"tel:" + phone} aria-label={title + " – Gọi " + phone}>
              <Phone size={17} aria-hidden="true" /> Gọi tư vấn
            </a>
          </article>
        ))}
      </div>
      <div className="coaching-contact">
        <span>Liên hệ tư vấn</span>
        <a href={"tel:" + phone}>{phone}</a>
        <button type="button" onClick={copyPhone}>
          {notice.startsWith("Đã") ? <Check size={16}/> : <Copy size={16}/>} Sao chép số
        </button>
        <span role="status">{notice}</span>
      </div>
    </section>
  );
}

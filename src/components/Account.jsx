import { useEffect, useRef, useState } from "react";
import { UserRound, X } from "lucide-react";
import { client, useAccount } from "../data/account";
import "./Account.css";

const titles = {
  login: "Đăng nhập", register: "Đăng ký", forgot: "Quên mật khẩu",
  profile: "Hồ sơ cá nhân", change: "Đổi mật khẩu", reset: "Đặt lại mật khẩu",
};
const messages = {
  invalid_credentials: "Email hoặc mật khẩu chưa đúng.",
  email_not_confirmed: "Hãy xác nhận email trước khi đăng nhập.",
  weak_password: "Hãy chọn mật khẩu mạnh hơn.",
  user_already_exists: "Email đã đăng ký. Hãy đăng nhập.",
  same_password: "Mật khẩu mới phải khác mật khẩu cũ.",
  over_email_send_rate_limit: "Đã hết lượt gửi email. Vui lòng thử lại sau.",
  over_request_rate_limit: "Quá nhiều yêu cầu. Hãy đợi rồi thử lại.",
  reauthentication_needed: "Vui lòng đăng nhập lại trước khi đổi mật khẩu.",
  otp_expired: "Liên kết đã hết hạn. Hãy yêu cầu email mới.",
};

async function cropAvatar(file) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5242880)
    throw new Error();
  const image = await createImageBitmap(file);
  const size = Math.min(image.width, image.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 192;
  canvas.getContext("2d").drawImage(image, (image.width-size)/2, (image.height-size)/2, size, size, 0, 0, 192, 192);
  image.close();
  return canvas.toDataURL("image/jpeg", 0.82);
}

export default function Account({ closeMenu }) {
  const store = useAccount();
  return <AccountPanel key={String(store.recovery)} store={store} closeMenu={closeMenu} />;
}

function AccountPanel({ store, closeMenu }) {
  const { user, recovery } = store;
  const dialog = useRef(null);
  const [mode, setMode] = useState(recovery ? "reset" : user ? "profile" : "login");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState(() => {
    if (user) {
      try { return JSON.parse(store.getItem("profile")) ?? {}; }
      catch { return {}; }
    }
    return {};
  });
  const [photo, setPhoto] = useState(saved.photo);
  const name = saved.name ?? user?.user_metadata?.display_name;
  const profile = mode === "profile";
  const changing = mode === "change" || mode === "reset";
  const register = mode === "register";

  useEffect(() => {
    if (recovery) dialog.current.showModal();
  }, [recovery]);

  function go(next, notice = "") {
    setMode(next);
    setMessage(notice);
  }

  function open(next) {
    closeMenu();
    setPhoto(saved.photo);
    go(next);
    dialog.current.showModal();
  }

  async function pickPhoto(event) {
    const file = event.target.files[0];
    if (!file) return;
    event.target.value = "";
    setBusy(true);
    setMessage("");
    try { setPhoto(await cropAvatar(file)); }
    catch { setMessage("Hãy chọn ảnh JPG, PNG hoặc WebP hợp lệ, tối đa 5 MB."); }
    finally { setBusy(false); }
  }

  async function submit(event) {
    event.preventDefault();
    if (!client || busy) return;
    const fields = new FormData(event.currentTarget);
    const password = fields.get("password");
    const display = fields.get("name")?.trim();
    const email = fields.get("email")?.trim();
    if ((register || profile) && !display) return setMessage("Hãy nhập tên hiển thị.");
    if ((register || changing) && password !== fields.get("confirm"))
      return setMessage("Mật khẩu nhập lại chưa khớp.");
    setBusy(true);
    setMessage("");
    const auth = client.auth;
    try {
      if (event.nativeEvent.submitter?.value === "logout") {
        const { error } = await auth.signOut({ scope: "local" });
        if (error) throw error;
      } else if (profile) {
        const next = { name: display, goal: fields.get("goal").trim(), photo };
        await store.setItem("profile", JSON.stringify(next));
        setSaved(next);
        setMessage("Đã lưu hồ sơ.");
      } else if (changing) {
        const { error } = await auth.updateUser({
          password, ...(mode === "change" && { current_password: fields.get("current") }),
        });
        if (error) throw error;
        setPhoto(saved.photo);
        go("profile", "Đã cập nhật mật khẩu.");
      } else if (mode === "forgot") {
        const { error } = await auth.resetPasswordForEmail(email, { redirectTo: window.location.origin });
        if (error) throw error;
        go("login", "Nếu email đã đăng ký, hãy kiểm tra hộp thư và thư rác để đặt lại mật khẩu.");
      } else {
        const result = register
          ? await auth.signUp({ email, password, options: {
              data: { display_name: display }, emailRedirectTo: window.location.origin,
            } })
          : await auth.signInWithPassword({ email, password });
        if (result.error) throw result.error;
        if (register && !result.data.session)
          go("login", "Kiểm tra email để xác nhận tài khoản, sau đó đăng nhập.");
      }
    } catch (error) {
      setMessage(messages[error.code] ?? (profile
        ? "Không thể lưu thay đổi. Tải lại trang nếu bạn vừa chỉnh sửa ở thiết bị khác."
        : "Chưa thể hoàn tất. Kiểm tra thông tin và thử lại sau."));
    } finally { setBusy(false); }
  }

  function link(next, text) {
    return <button type="button" disabled={busy} onClick={() => {
      setPhoto(saved.photo);
      go(next);
    }}>{text}</button>;
  }

  return (
    <>
      <div className="account-actions">
        <button className="account-trigger" aria-haspopup="dialog" onClick={() => open(user ? "profile" : "login")}>
          {saved.photo ? <img src={saved.photo} alt="" /> : <UserRound size={17} />}
          {user ? "Tài khoản" : "Đăng nhập"}
        </button>
        {!user && <button className="register-trigger" aria-haspopup="dialog" onClick={() => open("register")}>Đăng ký</button>}
      </div>
      <dialog ref={dialog} aria-labelledby="account-title" className="account-panel"
        onCancel={event => { if (busy) event.preventDefault(); }}
        onClose={() => { dialog.current?.querySelector("form")?.reset(); setMessage(""); }}>
        <button className="close-account" disabled={busy} aria-label="Đóng" onClick={() => dialog.current.close()}><X /></button>
        <h2 id="account-title">{titles[mode]}</h2>
        <form key={mode} onSubmit={submit}>
          {user && <p>{user.email}</p>}
          {profile && <div className="avatar-edit">
            {photo ? <img src={photo} alt="Ảnh đại diện" /> : <UserRound size={42} />}
            <div>
              <label>Chọn ảnh đại diện<input type="file" disabled={busy} accept="image/jpeg,image/png,image/webp" onChange={pickPhoto} /></label>
              <p>JPG, PNG, WebP · tối đa 5 MB</p>
              {photo && <button type="button" disabled={busy} onClick={() => setPhoto(null)}>Xóa ảnh</button>}
            </div>
          </div>}
          {(profile || register) && <label>Tên hiển thị<input disabled={!client || busy} name="name" defaultValue={profile && typeof name === "string" ? name : ""} autoComplete="name" required maxLength={60} /></label>}
          {profile && <label>Mục tiêu tập luyện<input disabled={busy} name="goal" defaultValue={saved.goal} placeholder="Ví dụ: Tăng cơ" maxLength={120} /></label>}
          {!user && <label>Email<input disabled={!client} type="email" name="email" autoComplete="email" required /></label>}
          {mode === "change" && <label>Mật khẩu hiện tại<input type="password" name="current" required autoComplete="current-password" /></label>}
          {mode !== "forgot" && !profile && <label>{changing ? "Mật khẩu mới" : "Mật khẩu"}
            <input disabled={!client} type="password" name="password" required minLength={8}
              placeholder="Ít nhất 8 ký tự" autoComplete={mode === "login" ? "current-password" : "new-password"} /></label>}
          {(register || changing) && <label>Nhập lại mật khẩu<input disabled={!client} type="password" name="confirm" required autoComplete="new-password" /></label>}
          <p role="status">{message}</p>
          <button className="account-submit" disabled={busy || !client}>
            {busy ? "Đang xử lý…" : profile ? "Lưu hồ sơ" : mode === "forgot" ? "Gửi liên kết đặt lại" : titles[mode]}
          </button>
          {profile && <div className="profile-links">
            {link("change", "Đổi mật khẩu")}
            <button value="logout" formNoValidate disabled={busy}>Đăng xuất</button>
          </div>}
          {changing && link("profile", "Quay lại hồ sơ")}
          {mode === "login" && <>
            {link("forgot", "Quên mật khẩu?")}
            {link("register", "Chưa có tài khoản? Đăng ký")}
          </>}
          {(register || mode === "forgot") && link("login", "Quay lại đăng nhập")}
          {!client && <p>Đang chờ kết nối Supabase. Bạn có thể dùng website ở chế độ khách.</p>}
        </form>
      </dialog>
    </>
  );
}

import { useRef, useState } from "react";
import { UserRound, X } from "lucide-react";
import { client, useAccount } from "../data/account";
import "./Account.css";

export default function Account({ closeMenu }) {
  const { user } = useAccount();
  const dialog = useRef(null);
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const displayName = user?.user_metadata?.display_name;
  const title = user ? "Tài khoản" : register ? "Đăng ký" : "Đăng nhập";

  async function submit(event) {
    event.preventDefault();
    if (!client || busy) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const password = fields.get("password");
    const name = fields.get("name")?.trim();
    if (register && !name) return setMessage("Hãy nhập tên hiển thị.");
    if (register && password !== fields.get("confirm")) return setMessage("Mật khẩu nhập lại chưa khớp.");
    setBusy(true);
    setMessage("");
    try {
      if (user) {
        const { error } = await client.auth.signOut({ scope: "local" });
        if (error) throw error;
        return;
      }
      const credentials = { email: fields.get("email").trim(), password };
      const result = register
        ? await client.auth.signUp({
            ...credentials,
            options: { data: { display_name: name }, emailRedirectTo: window.location.origin },
          })
        : await client.auth.signInWithPassword(credentials);
      if (result.error) throw result.error;
      if (register && !result.data.session) {
        form.reset();
        setRegister(false);
        setMessage("Kiểm tra email để xác nhận tài khoản, sau đó đăng nhập.");
      }
    } catch (error) {
      const messages = {
        invalid_credentials: "Email hoặc mật khẩu chưa đúng.",
        email_not_confirmed: "Hãy xác nhận email trước khi đăng nhập.",
        weak_password: "Hãy chọn mật khẩu mạnh hơn.",
        user_already_exists: "Email đã đăng ký. Hãy đăng nhập.",
      };
      setMessage(messages[error.code] ?? "Chưa thể hoàn tất. Hãy kiểm tra kết nối và thử lại sau.");
    } finally {
      setBusy(false);
    }
  }

  function openAccount(signUp) {
    closeMenu();
    setRegister(signUp);
    setMessage("");
    dialog.current.showModal();
  }

  return (
    <>
      <div className="account-actions">
        <button className="account-trigger" aria-haspopup="dialog" onClick={() => openAccount(false)}>
          <UserRound size={17} />{user ? "Tài khoản" : "Đăng nhập"}
        </button>
        {!user && (
          <button className="register-trigger" aria-haspopup="dialog" onClick={() => openAccount(true)}>
            Đăng ký
          </button>
        )}
      </div>
      <dialog ref={dialog} aria-labelledby="account-title" className="account-panel"
        onClose={() => {
          dialog.current.querySelector("form").reset();
          setMessage("");
          setRegister(false);
        }}>
        <button className="close-account" aria-label="Đóng" onClick={() => dialog.current.close()}><X /></button>
        <h2 id="account-title">{title}</h2>
        <form onSubmit={submit}>
          {user ? (
            <>
              <strong>{typeof displayName === "string" ? displayName : "Gym Atlas"}</strong>
              <p>{user.email}</p>
              <p>Lịch tập, nhật ký và thực đơn được lưu riêng trong tài khoản này.</p>
            </>
          ) : (
            <>
              {register && <label>Tên hiển thị<input disabled={!client} name="name" autoComplete="name" required maxLength={60} /></label>}
              <label>Email<input disabled={!client} type="email" name="email" autoComplete="email" required /></label>
              <label>Mật khẩu<input disabled={!client} type="password" name="password" required minLength={8}
                placeholder="Ít nhất 8 ký tự" autoComplete={register ? "new-password" : "current-password"} /></label>
              {register && <label>Nhập lại mật khẩu<input disabled={!client} type="password" name="confirm" required autoComplete="new-password" /></label>}
            </>
          )}
          <p role="status">{message}</p>
          <button className="account-submit" disabled={busy || !client}>
            {busy ? "Đang xử lý…" : user ? "Đăng xuất" : title}
          </button>
          {!user && <button type="button" disabled={busy} onClick={() => {
            setRegister(!register);
            setMessage("");
          }}>{register ? "Đã có tài khoản? Đăng nhập" : "Chưa có tài khoản? Đăng ký"}</button>}
          {!client && <p>Đang chờ kết nối Supabase. Bạn có thể dùng website ở chế độ khách.</p>}
        </form>
      </dialog>
    </>
  );
}

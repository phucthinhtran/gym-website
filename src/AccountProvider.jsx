import { useEffect, useState } from "react";
import { AccountContext, client, guest, recoveryLink, loadAccount } from "./data/account";

export default function AccountProvider({ children }) {
  const [account, setAccount] = useState(client ? null : guest);
  const [recoveryId, setRecoveryId] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!client) return;
    let current;
    const { data } = client.auth.onAuthStateChange((event, session) => {
      const user = session?.user;
      if (recoveryLink && event === "PASSWORD_RECOVERY") setRecoveryId(user?.id);
      if (!user) setRecoveryId(null);
      if (current === (user?.id ?? null)) return;
      current = user?.id ?? null;
      setFailed(false);
      setAccount(user ? null : guest);
      if (user) {
        const id = current;
        setTimeout(async () => {
          if (current !== id) return;
          try {
            const store = await loadAccount(user);
            if (current === id) setAccount(store);
          } catch {
            if (current === id) setFailed(true);
          }
        }, 0);
      }
    });
    return () => {
      current = undefined;
      data.subscription.unsubscribe();
    };
  }, []);

  if (failed) return (
    <div className="account-panel">
      <p>Không tải được dữ liệu tài khoản. Kiểm tra kết nối và cấu hình Supabase.</p>
      <button onClick={() => location.reload()}>Thử lại</button>
      <button onClick={() => client.auth.signOut({ scope: "local" })}>Đăng xuất</button>
    </div>
  );
  if (!account) return <p role="status">Đang tải tài khoản…</p>;
  return (
    <AccountContext.Provider key={account.user?.id ?? "guest"} value={recoveryId && recoveryId === account.user?.id ? { ...account, recovery: true } : account}>
      {children}
    </AccountContext.Provider>
  );
}

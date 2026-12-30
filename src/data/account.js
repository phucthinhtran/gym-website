import { createContext, useContext } from "react";
import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

const callback = new URLSearchParams(location.hash.slice(1));
export const recoveryLink = callback.get("type") === "recovery";
export const client = url && key ? createClient(url, key) : null;

export const guest = {
  getItem: (name) => localStorage.getItem(name),
  setItem: (name, value) => localStorage.setItem(name, value),
  keys: () => Object.keys(localStorage),
};

export const AccountContext = createContext(guest);
export const useAccount = () => useContext(AccountContext);

export async function loadAccount(user) {
  const table = () => client.from("gymatlas_accounts");
  const { data, error } = await table().select("records,revision").eq("user_id", user.id).maybeSingle();
  if (error) throw error;
  let records = data?.records ?? {};
  let revision = data?.revision ?? 0;
  let saving = false;

  return {
    user,
    getItem: (name) => records[name] ?? null,
    keys: () => Object.keys(records),
    async setItem(name, value) {
      if (saving) throw new Error("Save in progress");
      saving = true;
      try {
        // Refuse stale writes from other tabs or devices.
        const next = { records: { ...records, [name]: value }, revision: revision + 1 };
        const query = revision
          ? table().update(next).eq("user_id", user.id).eq("revision", revision)
          : table().insert({ ...next, user_id: user.id });
        const result = await query.select("revision").single();
        if (result.error) throw result.error;
        records = next.records;
        revision = result.data.revision;
      } finally {
        saving = false;
      }
    },
  };
}

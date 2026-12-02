"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function LoginForm() {
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => setHydrated(true), []);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErr("");
    setBusy(true);

    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setErr("Email atau password salah.");
      setBusy(false);
      return;
    }

    // Persist the auth cookie before the next server request reads it.
    await supabase.auth.getSession();
    await new Promise((resolve) => setTimeout(resolve, 200));
    window.location.assign("/admin");
  };

  return (
    <div className="adm-login-form-wrap">
      <div className="adm-login-form-head">
        <h2>Masuk ke dashboard</h2>
        <p>Gunakan akun admin yang sudah terdaftar.</p>
      </div>

      {err ? (
        <div className="adm-login-alert adm-login-alert-error" role="alert">
          <AlertCircle size={18} />
          <span>{err}</span>
        </div>
      ) : null}

      <form onSubmit={submit} data-hydrated={hydrated} className="adm-login-form">
        <label className="adm-field">
          <span>Email</span>
          <input
            type="email"
            name="email"
            placeholder="admin@brand.com"
            autoComplete="email"
            inputMode="email"
            required
            autoFocus
          />
        </label>

        <label className="adm-field">
          <span>Password</span>
          <span className="adm-password">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Masukkan password"
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="adm-password-toggle"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              <span>{showPassword ? "Tutup" : "Lihat"}</span>
            </button>
          </span>
        </label>

        <button type="submit" className="adm-btn adm-btn-block adm-login-submit" disabled={busy || !hydrated}>
          {busy ? <Loader2 size={18} className="adm-spin" /> : null}
          {busy ? "Memeriksa akun..." : hydrated ? "Masuk" : "Memuat..."}
        </button>
      </form>
    </div>
  );
}

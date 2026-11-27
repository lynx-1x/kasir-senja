"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRightIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  UserIcon,
} from "@/components/icons";

export function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    setError(null);
    setPending(true);

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = (await response.json().catch(() => null)) as {
        message?: string;
      } | null;

      if (!response.ok) {
        setError(data?.message ?? "Tidak bisa masuk. Coba lagi.");
        setPending(false);
        return;
      }

      router.replace("/kasir");
      router.refresh();
    } catch {
      setError("Koneksi bermasalah. Coba lagi.");
      setPending(false);
    }
  }

  function fillDemoCredentials() {
    setUsername("admin");
    setPassword("admin");
    setError(null);
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className="mt-7" noValidate>
        <div className="space-y-4">
          <div>
            <label htmlFor="username" className="text-sm font-medium text-ink">
              Username
            </label>
            <div className="relative mt-1.5">
              <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="Masukkan username"
                aria-invalid={error ? true : undefined}
                className="h-12 w-full rounded-xl border border-line bg-white pl-10 pr-3 text-sm text-ink outline-none transition placeholder:text-ink-soft/60 focus:border-cobalt focus:ring-4 focus:ring-cobalt/10"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="text-sm font-medium text-ink">
              Password
            </label>
            <div className="relative mt-1.5">
              <LockIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Masukkan password"
                aria-invalid={error ? true : undefined}
                className="h-12 w-full rounded-xl border border-line bg-white pl-10 pr-11 text-sm text-ink outline-none transition placeholder:text-ink-soft/60 focus:border-cobalt focus:ring-4 focus:ring-cobalt/10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={
                  showPassword ? "Sembunyikan password" : "Tampilkan password"
                }
                className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-ink-soft transition hover:bg-paper hover:text-ink"
              >
                {showPassword ? (
                  <EyeOffIcon className="h-4 w-4" />
                ) : (
                  <EyeIcon className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </div>

        {error ? (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-coral/25 bg-coral/5 px-3.5 py-3 text-sm text-coral"
          >
            {error}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={pending}
          className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-sun px-5 text-sm font-semibold text-ink transition hover:bg-[#ffd45f] disabled:cursor-wait disabled:opacity-70"
        >
          {pending ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-ink/25 border-t-ink" />
              Memeriksa akun...
            </>
          ) : (
            <>
              Masuk ke kasir
              <ArrowRightIcon className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <div className="mt-6 rounded-2xl border border-dashed border-line bg-white p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-ink">Akses demo</p>
            <p className="mt-1 font-mono text-xs text-ink-soft">admin / admin</p>
          </div>
          <button
            type="button"
            onClick={fillDemoCredentials}
            className="rounded-lg px-2 py-1 text-xs font-semibold text-cobalt transition hover:bg-sky"
          >
            Isi otomatis
          </button>
        </div>
      </div>
    </div>
  );
}

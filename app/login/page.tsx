"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { LOGOUT_NOTICE_KEY, useAuth } from "../auth-provider";

const LOGOUT_NOTICE_EVENT = "mi-web:logout-notice";

function subscribeToLogoutNotice(onChange: () => void) {
  window.addEventListener(LOGOUT_NOTICE_EVENT, onChange);
  return () => window.removeEventListener(LOGOUT_NOTICE_EVENT, onChange);
}

function getLogoutNotice() {
  return sessionStorage.getItem(LOGOUT_NOTICE_KEY) ?? "";
}

function getServerLogoutNotice() {
  return "";
}

function clearLogoutNotice() {
  sessionStorage.removeItem(LOGOUT_NOTICE_KEY);
  window.dispatchEvent(new Event(LOGOUT_NOTICE_EVENT));
}

export default function LoginPage() {
  const router = useRouter();
  const { login, setPassword, hasStoredPassword } = useAuth();
  const isSetup = !hasStoredPassword();

  const [password, setPasswordValue] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const logoutNotice = useSyncExternalStore(
    subscribeToLogoutNotice,
    getLogoutNotice,
    getServerLogoutNotice,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!password.trim()) {
      setError("Ingresa una contraseña para continuar.");
      return;
    }

    if (isSetup && password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setIsSubmitting(true);
    clearLogoutNotice();
    try {
      if (isSetup) {
        await setPassword(password);
      } else {
        await login(password);
      }
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo iniciar sesión.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function resetPassword() {
    if (
      window.confirm(
        "Esto borrará la contraseña guardada en este navegador. ¿Quieres continuar?",
      )
    ) {
      localStorage.removeItem("mi-web_password");
      localStorage.removeItem("mi-web_session");
      window.location.reload();
    }
  }

  return (
    <main className="relative flex min-h-full flex-1 items-center justify-center overflow-hidden bg-zinc-50 px-4 py-12 font-sans text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50 sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-indigo-200/40 blur-3xl dark:bg-indigo-500/10"
      />
      <div className="relative w-full max-w-md">
        <div className="mb-8 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-zinc-950 text-sm font-semibold tracking-wide text-white shadow-sm dark:bg-white dark:text-zinc-950">
            ND
          </span>
          <p className="mt-4 text-sm font-semibold tracking-tight">Nodo</p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Inventario de tecnología
          </p>
        </div>

        <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl shadow-zinc-950/5 dark:border-white/10 dark:bg-zinc-900 dark:shadow-black/20 sm:p-8">
          <div className="mb-7">
            <div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-700 dark:bg-indigo-400/10 dark:text-indigo-300">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5"
              >
                <path
                  d="M7 10V7a5 5 0 0 1 10 0v3m-11 0h12a2 2 0 0 1 2 2v8H4v-8a2 2 0 0 1 2-2Zm6 4v3"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {isSetup ? "Configura tu acceso" : "Te damos la bienvenida"}
            </h1>
            <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              {isSetup
                ? "Define una contraseña para iniciar sesión desde este navegador."
                : "Ingresa tu contraseña para continuar al inventario."}
            </p>
          </div>

          {logoutNotice && (
            <div
              role="status"
              className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-200"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="mt-0.5 h-5 w-5 shrink-0"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.78-9.72a.75.75 0 0 0-1.06-1.06L9 10.94 7.28 9.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.06 0l4.25-4.25Z"
                  clipRule="evenodd"
                />
              </svg>
              <p className="flex-1 leading-5">{logoutNotice}</p>
              <button
                type="button"
                onClick={clearLogoutNotice}
                aria-label="Cerrar mensaje"
                className="rounded-md px-1 text-lg leading-5 opacity-70 transition hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              >
                ×
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="password"
                className="text-sm font-medium text-zinc-800 dark:text-zinc-200"
              >
                {isSetup ? "Nueva contraseña" : "Contraseña"}
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => {
                    setPasswordValue(event.target.value);
                    if (error) setError("");
                  }}
                  autoComplete={isSetup ? "new-password" : "current-password"}
                  autoFocus
                  required
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "login-error" : undefined}
                  placeholder="Ingresa tu contraseña"
                  className="h-12 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 pr-20 text-sm outline-none transition placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 dark:border-white/10 dark:bg-zinc-950 dark:placeholder:text-zinc-500 dark:focus:border-indigo-400 dark:focus:bg-zinc-900 dark:focus:ring-indigo-400/10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-3 rounded-md px-2 text-xs font-medium text-zinc-500 transition hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:text-zinc-400 dark:hover:text-zinc-100"
                >
                  {showPassword ? "Ocultar" : "Mostrar"}
                </button>
              </div>
            </div>

            {isSetup && (
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="confirm-password"
                  className="text-sm font-medium text-zinc-800 dark:text-zinc-200"
                >
                  Confirmar contraseña
                </label>
                <input
                  id="confirm-password"
                  name="confirm-password"
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value);
                    if (error) setError("");
                  }}
                  autoComplete="new-password"
                  required
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "login-error" : undefined}
                  placeholder="Vuelve a escribir la contraseña"
                  className="h-12 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-sm outline-none transition placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 dark:border-white/10 dark:bg-zinc-950 dark:placeholder:text-zinc-500 dark:focus:border-indigo-400 dark:focus:bg-zinc-900 dark:focus:ring-indigo-400/10"
                />
              </div>
            )}

            {error && (
              <p
                id="login-error"
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-800 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-200"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-1 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-zinc-950 px-4 text-sm font-semibold text-white transition hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:cursor-wait disabled:opacity-60 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              {isSubmitting ? "Verificando..." : isSetup ? "Guardar y entrar" : "Entrar al inventario"}
            </button>
          </form>

          {!isSetup && (
            <div className="mt-6 border-t border-zinc-200 pt-5 text-center dark:border-white/10">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                ¿Olvidaste tu contraseña?{" "}
                <button
                  type="button"
                  onClick={resetPassword}
                  className="font-medium text-zinc-900 underline decoration-zinc-300 underline-offset-4 transition hover:decoration-zinc-900 dark:text-zinc-100 dark:decoration-zinc-600 dark:hover:decoration-zinc-100"
                >
                  Restablecer acceso
                </button>
              </p>
            </div>
          )}
        </section>

        <p className="mt-5 text-center text-xs leading-5 text-zinc-500 dark:text-zinc-500">
          La contraseña se guarda únicamente en este navegador.
        </p>
      </div>
    </main>
  );
}

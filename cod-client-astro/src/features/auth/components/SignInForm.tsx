import { useEffect, useState, type SyntheticEvent } from "react";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { authClient } from "@/lib/auth/client";
import { getSystemStatus } from "@/lib/api";
import { postSignInTarget } from "@/lib/gate";
import { notify } from "@/lib/notify";
import { useT } from "@/i18n/react";
import { Button } from "@/components/ui";

export function SignInForm({ next }: { next?: string | null }) {
  const t = useT("auth");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [demoMode, setDemoMode] = useState(false);

  useEffect(() => {
    let alive = true;
    getSystemStatus()
      .then((s) => {
        if (alive) setDemoMode(s.demoMode);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  function fillDemoCredentials() {
    setEmail(import.meta.env.PUBLIC_DEMO_EMAIL ?? "demo@codplatform.dz");
    if (import.meta.env.PUBLIC_DEMO_PASSWORD) {
      setPassword(import.meta.env.PUBLIC_DEMO_PASSWORD);
    }
  }

  async function onSubmit(e: SyntheticEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 15_000);
    try {
      const { error: authError } = await authClient.signIn.email(
        {
          email: email.trim(),
          password,
          rememberMe,
        },
        {
          signal: controller.signal,
        },
      );
      if (authError) {
        const message =
          authError.code === "INVALID_EMAIL_OR_PASSWORD" || authError.status === 401
            ? t("invalid_credentials")
            : authError.message || t("unexpected_error");
        setError(message);
        notify.error(message);
        return;
      }
      notify.flashSuccess(t("sign_in_success"));
      window.location.href = postSignInTarget(next ?? null);
    } catch {
      const message = t("unexpected_error");
      setError(message);
      notify.error(message);
    } finally {
      window.clearTimeout(timeoutId);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="mb-6">
        <h1 className="text-[26px] font-bold tracking-tight text-slate-900 dark:text-foreground">
          {t("welcome_back")}
        </h1>
        <p className="mt-1.5 text-sm leading-5 text-slate-500 dark:text-muted-foreground">
          {t("subtitle_partix")}
        </p>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-foreground" htmlFor="email">
          {t("email")}
        </label>
        <div className="relative">
          <Mail
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            id="email"
            type="email"
            dir="ltr"
            required
            aria-invalid={!!error}
            value={email}
            onInput={(e) => setEmail((e.target as HTMLInputElement).value)}
            placeholder={t("email_placeholder")}
            className="h-[46px] w-full rounded-xl border border-slate-300 bg-white ps-10 pe-3.5 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 dark:border-border dark:bg-card dark:text-foreground"
          />
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label className="block text-sm font-semibold text-slate-700 dark:text-foreground" htmlFor="password">
            {t("password")}
          </label>
          <a
            href="/forgot-password"
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 underline-offset-4 hover:underline"
          >
            {t("forgot_password")}
          </a>
        </div>
        <div className="relative">
          <Lock
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            required
            value={password}
            onInput={(e) => setPassword((e.target as HTMLInputElement).value)}
            placeholder={t("password_placeholder")}
            className="h-[46px] w-full rounded-xl border border-slate-300 bg-white ps-10 pe-11 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 dark:border-border dark:bg-card dark:text-foreground"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? t("hide_password") : t("show_password")}
            className="absolute end-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600"
          >
            {showPassword ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600 dark:text-muted-foreground">
        <input
          type="checkbox"
          checked={rememberMe}
          onChange={(e) => setRememberMe(e.currentTarget.checked)}
          className="size-4 rounded border-slate-300 accent-blue-600"
        />
        <span>{t("remember_me")}</span>
      </label>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={busy}
        className="flex h-12 w-full items-center justify-center rounded-xl bg-blue-600 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 active:scale-[0.99] disabled:opacity-60"
      >
        {busy ? (
          <span
            className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
            aria-label={t("signing_in")}
          />
        ) : (
          t("sign_in")
        )}
      </button>

      {demoMode && (
        <Button type="button" variant="outline" onClick={fillDemoCredentials} className="w-full rounded-xl">
          {t("demo_quick_login")}
        </Button>
      )}

      <p className="pt-2 text-center text-xs text-slate-400">© 2026 Partix</p>
    </form>
  );
}

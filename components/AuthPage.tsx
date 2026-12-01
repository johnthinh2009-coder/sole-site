import "@/app/auth.css";
import { AuthForm } from "@/components/AuthForm";

/** /login and /signup: one page, two tabs, a wax-sealed invitation to the Society under the spotlight. */
export function AuthPage({ mode }: { mode: "login" | "signup" }) {
  return (
    <main className="gate-page" id="main-content" tabIndex={-1}>
      <section className="gate-section" aria-label={mode === "signup" ? "Create an account" : "Sign in"}>
        <AuthForm mode={mode} />
      </section>
    </main>
  );
}

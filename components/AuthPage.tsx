import "@/app/auth.css";
import { AuthForm } from "@/components/AuthForm";

/** /login and /signup: one page, two tabs, your name written on the cup. */
export function AuthPage({ mode }: { mode: "login" | "signup" }) {
  return (
    <main>
      <section className="gate-section" aria-label={mode === "signup" ? "Create an account" : "Sign in"}>
        <AuthForm mode={mode} />
      </section>
    </main>
  );
}

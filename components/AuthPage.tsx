import { SiteHeader } from "@/components/SiteHeader";
import { AuthForm } from "@/components/AuthForm";

/** /login and /signup: one page, two tabs, the form inside a lit arch in the burgundy wall. */
export function AuthPage({ mode }: { mode: "login" | "signup" }) {
  return (
    <main>
      <SiteHeader tone="wall" />
      <section className="gate-section" aria-label={mode === "signup" ? "Create an account" : "Sign in"}>
        <AuthForm mode={mode} />
      </section>
    </main>
  );
}

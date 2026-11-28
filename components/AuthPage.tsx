import "@/app/label.css";
import "@/app/auth.css";
import { AuthForm } from "@/components/AuthForm";
import { Spotlight } from "@/components/graphic/Spotlight";

/** /login and /signup: one page, two tabs, the barista writing your name on the cup under the spotlight. */
export function AuthPage({ mode }: { mode: "login" | "signup" }) {
  return (
    <Spotlight as="main" className="gate-page" pool={false}>
      <section className="gate-section" aria-label={mode === "signup" ? "Create an account" : "Sign in"}>
        <AuthForm mode={mode} />
      </section>
    </Spotlight>
  );
}

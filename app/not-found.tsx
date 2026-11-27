import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";

export default function NotFound() {
  return (
    <main>
      <SiteHeader tone="paper" />
      <section className="notfound container">
        <p className="caps caps--gold">404</p>
        <h1 className="page-title">Not on the menu.</h1>
        <p className="page-sub">That page doesn&rsquo;t exist.</p>
        <div className="notfound-ctas">
          <Link href="/" className="btn btn-primary">
            Back to home
          </Link>
          <Link href="/menu/" className="btn btn-ghost">
            See the menu
          </Link>
        </div>
      </section>
    </main>
  );
}

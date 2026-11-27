import Link from "next/link";

export default function NotFound() {
  return (
    <main>
      <section className="page-head container notfound">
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

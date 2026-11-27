import type { Metadata } from "next";
import Link from "next/link";
import { site, societyRules } from "@/lib/content";
import { SiteHeader } from "@/components/SiteHeader";
import { SocietyCard } from "@/components/SocietyCard";

export const metadata: Metadata = {
  title: "The ŚOLE Society",
  description: site.society.sub,
  alternates: { canonical: "/society/" },
};

const steps = [
  ["Visit", "One visit, one stamp: a coffee, a brunch, a focaccia to take away."],
  [`Collect ${societyRules.stampsForReward}`, "Each stamp is a wax Ś seal pressed onto your card."],
  ["A coffee on us", "The eighth stamp turns your card into a reward ticket. Redeeming it starts a fresh card."],
] as const;

const faq = [
  ["How do I earn a stamp?", "One visit, one stamp. Any order counts."],
  ["What do eight stamps get me?", `${societyRules.stampsForReward} stamps, a ${societyRules.reward}.`],
  ["What happens when I redeem?", "Redeeming the coffee resets the card to zero, and a fresh card is ready straight away."],
  ["Can I collect more than eight stamps?", "A full card stays full until it is redeemed: extra visits don't spill over onto the next one."],
  ["Is the Society live?", "Not yet. This is a working demo: stamps are saved in this browser only, and the programme is a proposal with terms to be confirmed with ŚOLE."],
] as const;

export default function SocietyPage() {
  return (
    <main>
      <SiteHeader tone="paper" />
      <header className="soc-header container">
        <h1 className="page-title">{site.society.title}</h1>
        <p className="page-sub">{site.society.sub}</p>
      </header>

      <section className="container" aria-label="Your card">
        <SocietyCard />
      </section>

      <section className="soc-more container" aria-labelledby="how-it-works">
        <h2 id="how-it-works" className="h2">
          How it works
        </h2>
        <ol className="soc-steps">
          {steps.map(([title, body], i) => (
            <li key={title}>
              <span className="caps caps--gold">{String(i + 1).padStart(2, "0")}</span>
              <h3>{title}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ol>

        <div className="soc-faq">
          <h2 className="h2">Questions</h2>
          {faq.map(([question, answer]) => (
            <details key={question} data-testid="faq-item">
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>

        <p className="note soc-terms">
          Proposed programme. Terms to be confirmed with ŚOLE. Placing a demo order from the{" "}
          <Link href="/menu/" className="text-link">
            menu
          </Link>{" "}
          adds a stamp too.
        </p>
      </section>
    </main>
  );
}

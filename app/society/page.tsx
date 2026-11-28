import "./society.css";
import type { Metadata } from "next";
import Link from "next/link";
import { clipImages, site, societyRules } from "@/lib/content";
import { Pill } from "@/components/graphic/Pill";
import { SocietyCard } from "@/components/SocietyCard";
import { Spotlight } from "@/components/graphic/Spotlight";

export const metadata: Metadata = {
  title: "The ŚOLE Society",
  description: site.society.sub,
  alternates: { canonical: "/society/" },
};

const faq = [
  ["How do I earn a stamp?", "One visit, one stamp. Any order counts."],
  ["What do eight stamps get me?", `${societyRules.stampsForReward} stamps, a ${societyRules.reward}.`],
  ["What happens when I redeem?", "Redeeming the coffee resets the card to zero, and a fresh card is ready straight away."],
  ["Can I collect more than eight stamps?", "A full card stays full until it is redeemed: extra visits don't spill over onto the next one."],
  ["Is the Society live?", "Not yet. This is a working demo: stamps are saved in this browser only, and the programme is a proposal with terms to be confirmed with ŚOLE."],
] as const;

export default function SocietyPage() {
  return (
    <Spotlight as="main" className="socpage">
      <header className="split-head container soc-header">
        <div>
          <p className="label">Loyalty</p>
          <h1 className="cond cond-xl">
            <span className="soc-title-line">
              {site.society.title.replace(/ Society\.$/, "")} <Pill image={clipImages.pills.latte} eager />
            </span>
            <span className="soc-title-line tone-sand">Society.</span>
          </h1>
        </div>
        <p className="page-sub split-intro">{site.society.sub}</p>
      </header>

      <section className="container" aria-label="Your card">
        <SocietyCard />
      </section>

      <section className="soc-more container" aria-labelledby="how-it-works">
        <h2 id="how-it-works" className="h2">
          How it works
        </h2>
        <ol className="soc-steps" data-testid="society-steps">
          {site.society.steps.map((step, i) => (
            <li key={step}>
              <span className="soc-step-n">{i + 1}</span>
              <span className="soc-step-t">{step}</span>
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
    </Spotlight>
  );
}

import type { Metadata } from "next";
import { business, image } from "@/lib/content";
import { preload } from "react-dom";
import { SiteHeader } from "@/components/SiteHeader";
import { BookingTable } from "@/components/BookingTable";
import { BookTabs } from "@/components/BookTabs";
import { EnquiryForm } from "@/components/EnquiryForm";

export const metadata: Metadata = {
  title: "Book",
  description: `Request a table, a function or catering at ${business.fullName}, ${business.suburb.value}. We'll call you to confirm or with a quote.`,
  alternates: { canonical: "/book/" },
};

/** table settings, the catering board's food and its garnish: all cut from the demo photos */
const scene = {
  settings: [image("set-cappuccino"), image("set-eggs"), image("set-latte"), image("set-acai"), image("set-focaccia")],
  food: [image("food-focaccia-a"), image("food-focaccia-b")],
  garnish: [image("bit-rosemary-1"), image("bit-acai"), image("bit-rosemary-2")],
  marble: image("scene-marble"),
  board: image("scene-board"),
};

export default function BookPage() {
  // the marble top is a CSS background the browser would only find late
  preload(`${scene.marble.file}-${scene.marble.widths.at(-1)}.webp`, { as: "image", fetchPriority: "high" });
  return (
    <main>
      <SiteHeader tone="paper" />
      <section className="bk container" aria-label="Book a table, a function or catering">
        <BookTabs
          table={<BookingTable settings={scene.settings} marble={scene.marble} />}
          fn={<EnquiryForm kind="function" scene={scene} />}
          catering={<EnquiryForm kind="catering" scene={scene} />}
        />
      </section>
    </main>
  );
}

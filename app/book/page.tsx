import type { Metadata } from "next";
import { business, opening } from "@/lib/content";
import { SiteHeader } from "@/components/SiteHeader";
import { BookingTable } from "@/components/BookingTable";
import { BookTabs } from "@/components/BookTabs";
import { EnquiryForm } from "@/components/EnquiryForm";
import { OpeningList } from "@/components/OpeningList";

export const metadata: Metadata = {
  title: "Book",
  description: `Request a table, a function or catering at ${business.fullName}, ${business.suburb.value}. We will call you to confirm or with a quote.`,
  alternates: { canonical: "/book/" },
};

/** The reservation card on the burgundy wall (or, before the doors open, the opening list). */
export default function BookPage() {
  return (
    <main>
      <SiteHeader tone="wall" />
      <section className="rv" aria-label={opening.book === "list" ? "The opening list" : "Book a table, a function or catering"}>
        {opening.book === "list" ? (
          <div className="rv-stage">
            <div className="rv-card" data-testid="book-card">
              <div className="rv-face">
                <OpeningList />
              </div>
            </div>
          </div>
        ) : (
          <BookTabs table={<BookingTable />} fn={<EnquiryForm kind="function" />} catering={<EnquiryForm kind="catering" />} />
        )}
      </section>
    </main>
  );
}

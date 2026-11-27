import "../book.css";
import type { Metadata } from "next";
import { business, opening } from "@/lib/content";
import { BookingTable } from "@/components/BookingTable";
import { BookTabs } from "@/components/BookTabs";
import { EnquiryForm } from "@/components/EnquiryForm";
import { OpeningList } from "@/components/OpeningList";
import { Pendant } from "@/components/graphic/Kit";

export const metadata: Metadata = {
  title: "Book",
  description: `Request a table, a function or catering at ${business.fullName}, ${business.suburb.value}. We will call you to confirm or with a quote.`,
  alternates: { canonical: "/book/" },
};

/** The reservation poster on the burgundy plaster, under the pendants (or, before the doors open, the opening list). */
export default function BookPage() {
  return (
    <main>
      <section className="rv" aria-label={opening.book === "list" ? "The opening list" : "Book a table, a function or catering"}>
        <div className="rv-pendants" aria-hidden="true">
          <Pendant rod={70} width={58} />
          <Pendant rod={92} width={66} />
          <Pendant rod={70} width={58} />
        </div>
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

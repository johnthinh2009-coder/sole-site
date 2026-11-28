import "../book.css";
import type { Metadata } from "next";
import { business, opening } from "@/lib/content";
import { BookingTable } from "@/components/BookingTable";
import { BookTabs } from "@/components/BookTabs";
import { EnquiryForm } from "@/components/EnquiryForm";
import { OpeningList } from "@/components/OpeningList";

export const metadata: Metadata = {
  title: "Book",
  description: `Request a table, a function or catering at ${business.fullName}, ${business.suburb.value}. We will call you to confirm or with a quote.`,
  alternates: { canonical: "/book/" },
};

/** Book: the grouped tabs, a conversational form, and the order line on the counter (or, before the doors open, the opening list). */
export default function BookPage() {
  return (
    <main className="bkpage">
      <section aria-label={opening.book === "list" ? "The opening list" : "Book a table, a function or catering"}>
        {opening.book === "list" ? (
          <div className="bk container">
            <div className="bk-main">
              <div className="bk-panel" data-testid="book-card">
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

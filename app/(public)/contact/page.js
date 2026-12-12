import Link from "next/link";
import DisplayTitle from "@/components/site/DisplayTitle";
import ContactForm from "./ContactForm";
import { createClient } from "@/lib/supabase/server";
import { getPageText } from "@/lib/site";

export const metadata = {
  title: "Contact | GTCOP",
  description: "Get in touch with the GTCOP secretariat.",
};

export default async function ContactPage({ searchParams }) {
  // Old links sent ?country=… here; pass it on to the join form on Get involved
  const { country = "" } = await searchParams;
  const supabase = await createClient();
  const T = await getPageText(supabase, "contact"); // words from Admin → Pages → Contact
  const joinHref = country ? `/community?country=${encodeURIComponent(country)}#join` : "/community#join";

  return (
    <main>
      {/* Page header */}
      <section className="gt-pagehead">
        <div className="container gt-pagehead-inner">
          <p className="gt-crumb"><Link href="/">Home</Link> / Contact</p>
          <p className="gt-eyebrow-light">Contact</p>
          <DisplayTitle text={T.web_contact_title} />
          <p className="gt-pagehead-intro">{T.web_contact_intro}</p>
        </div>
      </section>

      {/* Contact form */}
      <section id="message" className="container gt-section gt-anchor">
        <div className="gt-contact">
          <div className="gt-contact-main">
            <p className="eyebrow">Send a message</p>
            <h2>{T.web_contact_form_heading}</h2>
            <ContactForm kind="contact" />
          </div>
          <aside className="gt-contact-side">
            {/* id="join" so old "/contact#join" links still land somewhere useful */}
            <div id="join" className="card gt-mv-card gt-anchor">
              <p className="eyebrow">{T.web_contact_join_heading}</p>
              <p className="gt-mv-text">{T.web_contact_join_text}</p>
              <Link href={joinHref} className="btn btn-primary gi-side-btn">Join the community</Link>
            </div>
            <div className="card gt-mv-card">
              <p className="eyebrow">Sharing documents?</p>
              <p className="gt-mv-text">
                Send us a message with the documents you&apos;d like to share, or{" "}
                <Link href="/community?as=contributor#join">ask to become a country contributor</Link>.
              </p>
            </div>
            <div className="card gt-mv-card">
              <p className="eyebrow">Looking for something?</p>
              <p className="gt-mv-text">
                Try <Link href="/resources">Resources</Link> for GTCOP&apos;s reports, webinars and blog, or the{" "}
                <Link href="/assessment">Regulatory mapping</Link> for country documents and results.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
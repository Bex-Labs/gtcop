import Link from "next/link";
import ContactForm from "./ContactForm";

export const metadata = {
  title: "Contact & Join | GTCOP",
  description: "Get in touch with the GTCOP secretariat, or ask to join GTCOP as a member, contributor or partner.",
};

export default function ContactPage() {
  return (
    <main>
      {/* CJ-01 Page header */}
      <section className="gt-pagehead">
        <div className="container gt-pagehead-inner">
          <p className="gt-crumb"><Link href="/">Home</Link> / Contact</p>
          <p className="gt-eyebrow-light">Contact</p>
          <h1>Get in touch with the secretariat</h1>
          <p className="gt-pagehead-intro">
            Questions about the assessment, documents to share, or interest in joining GTCOP: we&apos;d like to hear
            from you.
          </p>
          <nav className="gt-jumpnav" aria-label="On this page">
            <a href="#message">Send a message</a>
            <a href="#join">Join GTCOP</a>
          </nav>
        </div>
      </section>

      {/* Contact form */}
      <section id="message" className="container gt-section gt-anchor">
        <div className="gt-contact">
          <div className="gt-contact-main">
            <p className="eyebrow">Send a message</p>
            <h2>How can we help?</h2>
            <ContactForm kind="contact" />
          </div>
          <aside className="gt-contact-side">
            <div className="card gt-mv-card">
              <p className="eyebrow">Sharing documents?</p>
              <p className="gt-mv-text">
                Country contributors can upload documents directly after signing in.{" "}
                <Link href="/sign-in">Contributor sign in →</Link>
              </p>
            </div>
            <div className="card gt-mv-card">
              <p className="eyebrow">Looking for something?</p>
              <p className="gt-mv-text">
                Try the <Link href="/library">Library</Link> for documents, or the{" "}
                <Link href="/assessment">Assessment</Link> for country results.
              </p>
            </div>
          </aside>
        </div>
      </section>

      {/* CJ-02 Join form */}
      <section id="join" className="gt-partners gt-anchor">
        <div className="container gt-section">
          <div className="gt-contact">
            <div className="gt-contact-main">
              <p className="eyebrow">Join GTCOP</p>
              <h2>Become part of the community</h2>
              <p className="gt-intro gt-intro-gap">
                Tell us a little about yourself and how you&apos;d like to take part. The secretariat will follow up
                by email.
              </p>
              <ContactForm kind="join" />
            </div>
            <aside className="gt-contact-side">
              <p className="gt-side-title">Ways to take part</p>
              <ul className="gt-join-list">
                <li><strong>Member organisation</strong><span>Ministries, regulators and institutions shaping telehealth.</span></li>
                <li><strong>Country contributor</strong><span>Keep your country&apos;s documents and profile current.</span></li>
                <li><strong>Partner or funder</strong><span>Support country work and the community.</span></li>
                <li><strong>Individual practitioner</strong><span>Share what works and learn from peers.</span></li>
              </ul>
            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}
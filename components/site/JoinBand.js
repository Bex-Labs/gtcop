import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getPageText, getList } from "@/lib/site";

// Cream "Become part of GTCOP" band, used at the bottom of the homepage and the About page.
// Words: Admin → Pages → Footer & header → Join band. The 3 points: Admin → Lists → Join band.
export default async function JoinBand() {
  const supabase = await createClient();
  const [T, points] = await Promise.all([getPageText(supabase, "site"), getList(supabase, "join_band_points")]);

  return (
    <section id="join-band" className="gt-join">
      <div className="container gt-join-inner">
        <div className="gt-join-head">
          <div className="gt-join-title">
            <p className="eyebrow">{T.web_site_join_eyebrow}</p>
            <h2>{T.web_site_join_heading}</h2>
          </div>
          <div className="gt-actions">
            <Link href="/community#join" className="btn gt-btn-white">{T.web_site_join_button}</Link>
            <Link href="/contact" className="btn gt-btn-white">Contact the team</Link>
          </div>
        </div>
        {points.length > 0 && (
          <div className="gt-take-part">
            {points.map((t) => (
              <div key={t.id}>
                <strong>{t.title}</strong>
                {t.text && <p>{t.text}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
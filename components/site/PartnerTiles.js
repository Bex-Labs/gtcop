// Partner tiles, used on the homepage and the About page.
// The partners come from Admin → Lists → Partners (the page passes them in).
// With a logo, the tile shows the logo; without one, it shows the name.

export default function PartnerTiles({ partners = [] }) {
  return (
    <ul className="gt-logos">
      {partners.map((p) => {
        const inside = (
          <>
            {p.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.logo} alt={p.name} className="gt-logo-img" loading="lazy" />
            ) : (
              <strong>{p.name}</strong>
            )}
            {p.role && <span>{p.role}</span>}
          </>
        );
        return (
          <li key={p.id ?? p.name} className={p.logo ? "has-logo" : undefined}>
            {p.website ? (
              <a href={p.website} target="_blank" rel="noopener noreferrer" className="gt-logo-link">
                {inside}
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            ) : (
              inside
            )}
          </li>
        );
      })}
    </ul>
  );
}
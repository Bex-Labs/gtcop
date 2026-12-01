// Main partners, shown as name tiles until real logos arrive (AD-03).
// Used on the homepage and the About page, so the list only lives here.
// Names and roles still to be confirmed with GTCOP.

export const PARTNERS = [
  { name: "VillageReach", role: "Lead organisation" },
  { name: "World Health Organization", role: "Core partner" },
  { name: "Geneva Digital Health Hub", role: "Core partner" },
  { name: "ISfTeH", role: "Core partner" },
  { name: "Gates Foundation", role: "Funder" },
  { name: "Skoll Foundation", role: "Funder" },
  { name: "WHO AFRO", role: "Collaborator" },
  { name: "HELINA", role: "Collaborator" },
];

export default function PartnerTiles() {
  return (
    <ul className="gt-logos">
      {PARTNERS.map((p) => (
        <li key={p.name}>
          <strong>{p.name}</strong>
          <span>{p.role}</span>
        </li>
      ))}
    </ul>
  );
}
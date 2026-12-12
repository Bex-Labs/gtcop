// Hero picture: GTCOP in the middle, linked to the groups it brings together.
// Pure SVG, no JavaScript. Colours follow the GTCOP brand.

const NODES = [
  { x: 220, y: 56, label: "Governments", lx: 220, ly: 20 },
  { x: 357, y: 155, label: "Implementers", lx: 380, ly: 200 },
  { x: 305, y: 317, label: "Researchers", lx: 320, ly: 370 },
  { x: 135, y: 317, label: "Funders", lx: 120, ly: 370 },
  { x: 83, y: 155, label: "Partners", lx: 60, ly: 200 },
];

export default function ConnectionDiagram() {
  const ring = NODES.map((n) => `${n.x},${n.y}`).join(" ");

  return (
    <svg
      className="gt-diagram"
      viewBox="0 0 440 400"
      role="img"
      aria-label="How GTCOP works: GTCOP connects governments, implementers, researchers, funders and partners, and each group learns from the others"
    >
      {/* Soft background rings */}
      <g fill="none" stroke="#FFFFFF" strokeOpacity=".12">
        <circle cx="220" cy="200" r="190" />
        <circle cx="220" cy="200" r="130" />
      </g>

      {/* Lines from GTCOP to each group */}
      <g stroke="#8FC0CC" strokeWidth="2">
        {NODES.map((n) => (
          <line key={n.label} x1="220" y1="200" x2={n.x} y2={n.y} />
        ))}
      </g>

      {/* Dashed line joining the groups to each other */}
      <polygon points={ring} fill="none" stroke="#8FC0CC" strokeWidth="1.5" strokeDasharray="4 6" />

      {/* The groups */}
      <g fill="#16525F" stroke="#D4E7EC" strokeWidth="2">
        {NODES.map((n) => (
          <circle key={n.label} cx={n.x} cy={n.y} r="26" />
        ))}
      </g>

      {/* GTCOP in the middle: white circle, teal text */}
      <circle cx="220" cy="200" r="54" fill="#FFFFFF" />
      <circle cx="220" cy="200" r="64" fill="none" stroke="#FFFFFF" strokeOpacity=".5" />
      <text x="220" y="196" textAnchor="middle" fontSize="19" fontWeight="700" fill="#0B4454">GTCOP</text>
      <text x="220" y="215" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0B4454">connects</text>

      {/* Group names */}
      <g fontSize="14" fontWeight="600" fill="#FFFFFF" textAnchor="middle">
        {NODES.map((n) => (
          <text key={n.label} x={n.lx} y={n.ly}>{n.label}</text>
        ))}
      </g>
    </svg>
  );
}
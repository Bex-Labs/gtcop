// Small "linked dots" symbol shown beside the hero label. Decoration only.

const DOTS = [
  [22, 6],
  [37, 17],
  [31, 37],
  [13, 37],
  [7, 17],
];

export default function ConnectionEmblem() {
  return (
    <svg className="gt-emblem" width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
      <g stroke="#E2C98A" strokeWidth="2">
        {DOTS.map(([x, y]) => (
          <line key={`${x}-${y}`} x1="22" y1="22" x2={x} y2={y} />
        ))}
      </g>
      <g fill="#0B4454" stroke="#E2C98A" strokeWidth="2">
        {DOTS.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="4" />
        ))}
      </g>
      <circle cx="22" cy="22" r="7" fill="#B79443" />
    </svg>
  );
}
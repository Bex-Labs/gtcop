// One headline figure: a big number and a short caption
export default function StatTile({ value, label }) {
  return (
    <div className="gt-stat">
      <p className="gt-stat-value">{value}</p>
      <p className="gt-stat-label">{label}</p>
    </div>
  );
}
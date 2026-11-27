// Eyebrow + heading + optional intro, used at the top of a section
export default function SectionHeading({ eyebrow, title, intro, light = false }) {
  return (
    <div className="gt-heading">
      {eyebrow && <p className={light ? "gt-eyebrow-light" : "eyebrow"}>{eyebrow}</p>}
      <h2 className={light ? "gt-on-dark" : undefined}>{title}</h2>
      {intro && <p className={light ? "gt-intro gt-on-dark-soft" : "gt-intro"}>{intro}</p>}
    </div>
  );
}
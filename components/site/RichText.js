// Turns text typed in the admin form into headings, bullet lists and paragraphs.
// "## " starts a heading, "- " a bullet point, and a blank line separates paragraphs.
export default function RichText({ text }) {
  if (!text) return null;
  const blocks = text.replace(/\r/g, "").split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  return blocks.map((block, i) => {
    const lines = block.split("\n");
    if (lines.every((l) => /^[-*•]\s+/.test(l.trim()))) {
      return <ul key={i}>{lines.map((l, j) => <li key={j}>{l.trim().replace(/^[-*•]\s+/, "")}</li>)}</ul>;
    }
    if (lines[0].startsWith("## ")) {
      const rest = lines.slice(1).join("\n").trim();
      return (
        <div key={i}>
          <h2>{lines[0].slice(3)}</h2>
          {rest && <p>{rest}</p>}
        </div>
      );
    }
    return <p key={i}>{block}</p>;
  });
}
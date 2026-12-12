// A page title in the regulatory mapping style: thin words, then bold words.
// In Admin, put the words to make bold between *stars*:
//   "Telehealth works better when *implementers learn together.*"
// A title with no stars is shown all in bold.

export default function DisplayTitle({ text = "" }) {
  if (!text.includes("*")) {
    return <h1>{text}</h1>;
  }
  const parts = text.split("*"); // even = thin, odd = bold
  return (
    <h1 className="display">
      {parts.map((part, i) => (i % 2 === 1 ? <strong key={i}>{part}</strong> : part))}
    </h1>
  );
}
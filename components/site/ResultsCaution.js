// Required wherever maturity scores or levels appear (VillageReach maturity data workbook)
const DEFAULT_TEXT =
  "Scores describe the policy and regulatory environment, not whether telehealth services are operating, used or improving outcomes. All results are provisional and not yet validated with national focal points.";

export default function ResultsCaution({ text = DEFAULT_TEXT }) {
  return (
    <div className="gt-caution" role="note">
      <strong>Read these results with care.</strong> {text}
    </div>
  );
}
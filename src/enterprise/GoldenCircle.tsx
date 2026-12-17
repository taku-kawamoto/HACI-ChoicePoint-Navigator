// The rings sit behind the five paired rows. Each mobile page reveals its own half.
export function GoldenCircle() {
  return <div className="golden-backdrop" aria-hidden="true">
    <div className="golden-bands">
      <i data-golden-ring="what" /><i data-golden-ring="how" /><i data-golden-ring="why" />
    </div>
  </div>;
}

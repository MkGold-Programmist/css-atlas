export function Range({
  label,
  min = 0,
  max,
  step = 1,
  value,
  onChange,
  unit = "",
}) {
  return (
    <label className="range">
      <span>
        {label}
        <output>
          {value}
          {unit}
        </output>
      </span>
      <input
        type="range"
        aria-label={label}
        aria-valuetext={value + unit}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

export default function CalculatorNumberField({
  id,
  label,
  value,
  onChange,
  min,
  max,
  step = 'any',
  prefix,
  suffix,
  hint,
}) {
  const input = (
    <input
      aria-describedby={hint ? `${id}-hint` : undefined}
      id={id}
      max={max}
      min={min}
      onChange={(event) => onChange(event.target.value)}
      step={step}
      type="number"
      value={value ?? ''}
    />
  )

  return (
    <div className="advanced-field">
      <label className="field-label" htmlFor={id}>{label}</label>
      {prefix || suffix ? (
        <div className={prefix ? 'input-with-prefix' : 'input-with-suffix'}>
          {prefix && <span>{prefix}</span>}
          {input}
          {suffix && <span>{suffix}</span>}
        </div>
      ) : input}
      {hint && <div className="field-hint" id={`${id}-hint`}>{hint}</div>}
    </div>
  )
}

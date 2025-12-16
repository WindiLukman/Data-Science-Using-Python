'use client';

export default function ToggleSwitch({ leftLabel = '', rightLabel = '', checked, onChange }) {
  return (
    <div className="toggle-group">
      {leftLabel ? <span className={`toggle-text ${!checked ? 'active' : ''}`}>{leftLabel}</span> : null}
      <label className="toggle">
        <input type="checkbox" checked={checked} onChange={(e) => onChange?.(e.target.checked)} />
        <span className="toggle-slider" />
      </label>
      {rightLabel ? <span className={`toggle-text ${checked ? 'active' : ''}`}>{rightLabel}</span> : null}
    </div>
  );
}

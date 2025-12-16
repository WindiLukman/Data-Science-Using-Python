'use client';

export default function SliderControl({ labels = [], value = 0, onChange }) {
  const max = Math.max(labels.length - 1, 0);
  const handleChange = (e) => {
    const next = Number(e.target.value);
    onChange?.(Number.isNaN(next) ? 0 : next);
  };

  const currentLabel = labels[value] ?? '';
  const tickCount = labels.length;

  return (
    <div className="slider-control">
      <div className="slider-rail">
        <div className="slider-track" />
        <div className="slider-ticks">
          {labels.map((_, idx) => {
            const left = max === 0 ? 0 : (idx / max) * 100;
            return <span key={idx} className="slider-tick" style={{ left: `${left}%` }} />;
          })}
        </div>
        <input
          type="range"
          min={0}
          max={max}
          step={1}
          value={value}
          onChange={handleChange}
          className="range custom-range"
          aria-label="Timeframe slider"
          style={{ '--tick-count': tickCount }}
        />
      </div>
      <div className="slider-label-row">
        <span className="slider-label">Timeframe: {currentLabel || 'N/A'}</span>
        <span className="slider-metrics">
          {labels.length ? `${value + 1}/${labels.length}` : 'No data'}
        </span>
      </div>
    </div>
  );
}

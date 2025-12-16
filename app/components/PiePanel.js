'use client';

import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';
import { Pie } from 'react-chartjs-2';
import SliderControl from './SliderControl';
import ToggleSwitch from './ToggleSwitch';

ChartJS.register(ArcElement, Tooltip, Legend);

const FONT_FAMILY = '"Space Grotesk", "Segoe UI", "Fira Sans", "Helvetica Neue", sans-serif';

const colors = [
  '#4fd1c5',
  '#7c5dfa',
  '#ffbf69',
  '#40a0ff',
  '#ff6392',
  '#a8de66',
  '#ffe066',
  '#6ee7b7'
];

export default function PiePanel({
  title,
  subtitle,
  labels = [],
  datasets = [],
  selectedIndex = 0,
  onIndexChange,
  showToggle = false,
  toggleChecked = false,
  onToggleChange
}) {
  const values = datasets.map((d) => d.data?.[selectedIndex] ?? 0);
  const activeLabel = labels[selectedIndex] ?? '';

  const pieData = {
    labels: datasets.map((d) => d.label),
    datasets: [
      {
        data: values,
        backgroundColor: colors,
        borderColor: '#0a0d14',
        borderWidth: 1
      }
    ]
  };

  const options = {
    plugins: {
      legend: {
        labels: {
          color: '#ffffff',
          font: { family: FONT_FAMILY }
        }
      },
      tooltip: {
        backgroundColor: '#111827',
        titleColor: '#fff',
        bodyColor: '#f2f5ff',
        borderColor: '#24324d',
        borderWidth: 1,
        titleFont: { family: FONT_FAMILY },
        bodyFont: { family: FONT_FAMILY }
      }
    }
  };

  return (
    <section className="chart-card">
      <div className="chart-header">
        <div>
          <div className="chart-title">{title}</div>
          <div className="chart-subtitle">{subtitle}</div>
          <div className="chart-meta">{activeLabel ? `Showing: ${activeLabel}` : 'No data'}</div>
        </div>
        {showToggle ? (
          <ToggleSwitch
            leftLabel="Quarterly"
            rightLabel="Yearly"
            checked={toggleChecked}
            onChange={(checked) => onToggleChange?.(checked)}
          />
        ) : null}
      </div>
      <div className="chart-body">
        {labels.length && datasets.length ? (
          <Pie data={pieData} options={options} />
        ) : (
          <div className="loading">No chart data</div>
        )}
      </div>
      <div className="chart-footer">
        <SliderControl labels={labels} value={selectedIndex} onChange={onIndexChange} />
      </div>
    </section>
  );
}

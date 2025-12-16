'use client';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Legend,
  Tooltip,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Legend, Tooltip, Filler);

const FONT_FAMILY = '"Space Grotesk", "Segoe UI", "Fira Sans", "Helvetica Neue", sans-serif';

const palette = [
  'rgba(79, 209, 197, 1)',
  'rgba(124, 93, 250, 1)',
  'rgba(255, 191, 105, 1)',
  'rgba(64, 160, 255, 1)',
  'rgba(255, 99, 146, 1)',
  'rgba(168, 222, 102, 1)'
];

const buildOptions = (yLabel = 'Sum of Deals') => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: true,
      labels: { color: '#dce3f3', usePointStyle: true, font: { family: FONT_FAMILY } }
    },
    tooltip: {
      mode: 'index',
      intersect: false,
      backgroundColor: '#111827',
      titleColor: '#fff',
      bodyColor: '#f2f5ff',
      borderColor: '#24324d',
      borderWidth: 1,
      titleFont: { family: FONT_FAMILY },
      bodyFont: { family: FONT_FAMILY }
    }
  },
  interaction: { mode: 'nearest', intersect: false },
  scales: {
    x: {
      ticks: { color: '#c4cde5', maxRotation: 0, font: { family: FONT_FAMILY } },
      grid: { color: 'rgba(255, 255, 255, 0.05)' }
    },
    y: {
      ticks: { color: '#c4cde5', font: { family: FONT_FAMILY } },
      grid: { color: 'rgba(255, 255, 255, 0.05)' },
      title: { display: true, text: yLabel, color: '#c4cde5', font: { family: FONT_FAMILY } }
    }
  }
});

export default function ChartPanel({ title, subtitle, chartData, yLabel, controls = null }) {
  const labels = chartData?.labels || [];
  const datasets = (chartData?.datasets || []).map((series, idx) => ({
    label: series.label,
    data: series.data,
    borderColor: palette[idx % palette.length],
    backgroundColor: palette[idx % palette.length].replace('1)', '0.16)'),
    borderWidth: 2,
    tension: 0.35,
    pointRadius: 2.6,
    fill: false
  }));

  return (
    <section className="chart-card">
      <div className="chart-header">
        <div>
          <div className="chart-title">{title}</div>
          {subtitle ? <div className="chart-subtitle">{subtitle}</div> : null}
        </div>
        {controls ? controls : <div className="chart-meta">{labels.length ? `${labels.length} time points` : 'No data'}</div>}
      </div>
      <div className="chart-body">
        {labels.length && datasets.length ? (
          <Line data={{ labels, datasets }} options={buildOptions(yLabel)} />
        ) : (
          <div className="loading">No chart data</div>
        )}
      </div>
    </section>
  );
}

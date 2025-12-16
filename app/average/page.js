'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import ChartPanel from '../components/ChartPanel';
import { ErrorState, LoadingState } from '../components/Status';
import Sidebar from '../components/Sidebar';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:4000';
const MIN_YEAR = 2012;
const MAX_YEAR = 2025;

const buildChartData = (records, industry, country, valueKey = 'value') => {
  if (!records?.length) return { labels: [], datasets: [] };

  const groupByIndustry = industry === 'all';
  const groupByCountry = country === 'all';

  const filtered = records.filter((row) => {
    const year = Number(row.year);
    const inRange = year >= MIN_YEAR && year <= MAX_YEAR;
    const matchIndustry = groupByIndustry ? true : row.industry === industry;
    const matchCountry = groupByCountry ? true : row.country_label === country;
    return inRange && matchIndustry && matchCountry;
  });

  if (!filtered.length) return { labels: [], datasets: [] };

  const years = Array.from(new Set(filtered.map((row) => Number(row.year)))).sort((a, b) => a - b);

  let seriesKey;
  if (groupByIndustry && groupByCountry) {
    seriesKey = (row) => row.industry;
  } else if (groupByIndustry) {
    seriesKey = (row) => row.industry;
  } else if (groupByCountry) {
    seriesKey = (row) => row.country_label;
  } else {
    seriesKey = () => (country === 'all' ? 'All countries' : country);
  }

  const seriesMap = new Map();

  filtered.forEach((row) => {
    const key = seriesKey(row);
    if (!seriesMap.has(key)) {
      seriesMap.set(key, {});
    }
    const bucket = seriesMap.get(key);
    const year = Number(row.year);
    const value = Number(row[valueKey] || row.value || 0);
    bucket[year] = (bucket[year] || 0) + value;
  });

  const datasets = Array.from(seriesMap.entries()).map(([label, totals]) => ({
    label,
    data: years.map((year) => Number((totals[year] || 0).toFixed(2)))
  }));

  return { labels: years.map(String), datasets };
};

export default function AverageInvestmentsPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedIndustry, setSelectedIndustry] = useState('all');
  const [selectedCountry, setSelectedCountry] = useState('all');

  const fetchData = useCallback(
    async (refresh = false) => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch(`${API_BASE}/api/data${refresh ? '?refresh=true' : ''}`, {
          cache: 'no-store'
        });

        if (!response.ok) {
          const text = await response.text();
          throw new Error(text || 'Failed to fetch data');
        }

        const json = await response.json();
        setData(json);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchData(false);
  }, [fetchData]);

  const investments = data?.investment_average;

  useEffect(() => {
    if (!investments?.industries?.length) return;
    if (selectedIndustry === 'all') return;
    if (!investments.industries.includes(selectedIndustry)) {
      setSelectedIndustry('all');
      setSelectedCountry('all');
    }
  }, [investments, selectedIndustry]);

  const availableCountries = useMemo(() => {
    if (!investments?.records?.length) return [];
    const set = new Set();
    investments.records.forEach((row) => {
      if ((selectedIndustry === 'all' || row.industry === selectedIndustry) && row.country_label) {
        set.add(row.country_label);
      }
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [investments, selectedIndustry]);

  useEffect(() => {
    if (selectedCountry === 'all') return;
    if (!availableCountries.includes(selectedCountry)) {
      setSelectedCountry('all');
    }
  }, [availableCountries, selectedCountry]);

  const chartData = useMemo(
    () => buildChartData(investments?.records, selectedIndustry, selectedCountry, 'average_deal'),
    [investments, selectedIndustry, selectedCountry]
  );

  const aggregateValue = useMemo(() => {
    if (!chartData?.datasets?.length) return 0;
    return chartData.datasets.reduce(
      (outerSum, series) =>
        outerSum + series.data.reduce((innerSum, val) => innerSum + Number(val || 0), 0),
      0
    );
  }, [chartData]);

  return (
    <main className="page">
      <div className="page-shell">
        <Sidebar active="ai-investments-average" />
        <div className="content-column">
          <header className="hero">
            <div className="title">AI Investments</div>
            <p className="subtitle">
              Average AI investment deal size by industry and country using the datasets from{' '}
              <code>data/average investment size</code>.
            </p>
          </header>

          {error ? <ErrorState message={error} /> : null}
          {!investments ? (
            <LoadingState text={loading ? 'Loading chart...' : 'Waiting for data...'} />
          ) : (
            <section className="chart-column">
              <ChartPanel
                title="Average AI Investment Size"
                subtitle="Average deal size per year; filter by industry and country"
                chartData={chartData}
                yLabel="Average deal size (USD millions)"
                controls={
                  <div className="filters">
                    <div className="filter-field">
                      <label className="filter-label" htmlFor="industry-select-avg">
                        Industry
                      </label>
                      <select
                        id="industry-select-avg"
                        className="select"
                        value={selectedIndustry}
                        onChange={(e) => setSelectedIndustry(e.target.value)}
                      >
                        <option value="all">All industries</option>
                        {(investments?.industries || []).map((industry) => (
                          <option key={industry} value={industry}>
                            {industry}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="filter-field">
                      <label className="filter-label" htmlFor="country-select-avg">
                        Country / region
                      </label>
                      <select
                        id="country-select-avg"
                        className="select"
                        value={selectedCountry}
                        onChange={(e) => setSelectedCountry(e.target.value)}
                      >
                        <option value="all">All countries</option>
                        {availableCountries.map((country) => (
                          <option key={country} value={country}>
                            {country}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="chart-meta">
                      {chartData.labels.length
                        ? `${chartData.labels.length} years | ${aggregateValue.toLocaleString()} total`
                        : 'No data for this selection'}
                    </div>
                    <button className="button" onClick={() => fetchData(true)} disabled={loading}>
                      {loading ? 'Refreshing...' : 'Refresh data'}
                    </button>
                  </div>
                }
              />
            </section>
          )}
        </div>
      </div>
    </main>
  );
}

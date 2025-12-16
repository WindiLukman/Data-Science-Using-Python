'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import PiePanel from '../components/PiePanel';
import { ErrorState, LoadingState } from '../components/Status';
import Sidebar from '../components/Sidebar';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:4000';
const MIN_YEAR = 2012;
const MAX_YEAR = 2025;

const buildPieSeries = (records, industry, country, valueKey = 'value') => {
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
  if (groupByIndustry) {
    seriesKey = (row) => row.industry;
  } else if (groupByCountry) {
    seriesKey = (row) => row.country_label;
  } else {
    seriesKey = (row) => row.country_label || 'Selection';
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

export default function AnalysisPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const [selectedIndustry, setSelectedIndustry] = useState('all');
  const [selectedCountry, setSelectedCountry] = useState('all');

  const [countsIndex, setCountsIndex] = useState(0);
  const [sumsIndex, setSumsIndex] = useState(0);
  const [avgIndex, setAvgIndex] = useState(0);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${API_BASE}/api/data`, { cache: 'no-store' });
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
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const availableIndustries = useMemo(() => data?.investment_counts?.industries || [], [data]);

  const availableCountries = useMemo(() => {
    if (!data?.investment_counts?.records?.length) return [];
    const set = new Set();
    data.investment_counts.records.forEach((row) => {
      if ((selectedIndustry === 'all' || row.industry === selectedIndustry) && row.country_label) {
        set.add(row.country_label);
      }
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [data, selectedIndustry]);

  useEffect(() => {
    if (!availableIndustries.length) return;
    if (selectedIndustry !== 'all' && !availableIndustries.includes(selectedIndustry)) {
      setSelectedIndustry('all');
      setSelectedCountry('all');
    }
  }, [availableIndustries, selectedIndustry]);

  useEffect(() => {
    if (selectedCountry === 'all') return;
    if (!availableCountries.includes(selectedCountry)) {
      setSelectedCountry('all');
    }
  }, [availableCountries, selectedCountry]);

  const countsPie = useMemo(
    () => buildPieSeries(data?.investment_counts?.records, selectedIndustry, selectedCountry, 'deals'),
    [data, selectedIndustry, selectedCountry]
  );
  const sumsPie = useMemo(
    () => buildPieSeries(data?.investment_sums?.records, selectedIndustry, selectedCountry, 'sum_of_deals'),
    [data, selectedIndustry, selectedCountry]
  );
  const averagePie = useMemo(
    () => buildPieSeries(data?.investment_average?.records, selectedIndustry, selectedCountry, 'average_deal'),
    [data, selectedIndustry, selectedCountry]
  );

  useEffect(() => {
    if (countsPie.labels.length) setCountsIndex(countsPie.labels.length - 1);
    if (sumsPie.labels.length) setSumsIndex(sumsPie.labels.length - 1);
    if (averagePie.labels.length) setAvgIndex(averagePie.labels.length - 1);
  }, [countsPie.labels.length, sumsPie.labels.length, averagePie.labels.length]);

  return (
    <main className="page">
      <div className="page-shell">
        <Sidebar active="analysis" />
        <div className="content-column">
          <header className="hero">
            <div className="title">Analysis</div>
            <p className="subtitle">
              Explore distribution snapshots for each dataset using the slider to move through timeframes.
            </p>
          </header>

          <div className="filters" style={{ marginBottom: '8px' }}>
            <div className="filter-field">
              <label className="filter-label" htmlFor="industry-select-analysis">
                Industry
              </label>
              <select
                id="industry-select-analysis"
                className="select"
                value={selectedIndustry}
                onChange={(e) => setSelectedIndustry(e.target.value)}
              >
                <option value="all">All industries</option>
                {availableIndustries.map((industry) => (
                  <option key={industry} value={industry}>
                    {industry}
                  </option>
                ))}
              </select>
            </div>
            <div className="filter-field">
              <label className="filter-label" htmlFor="country-select-analysis">
                Country / region
              </label>
              <select
                id="country-select-analysis"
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
          </div>

          {error ? <ErrorState message={error} /> : null}
          {!data ? (
            <LoadingState text={loading ? 'Loading charts…' : 'Waiting for data…'} />
          ) : (
            <section className="analysis-grid">
              <PiePanel
                title="Number of Investments"
                subtitle="Share by industry (all) or by country (when an industry is selected)"
                labels={countsPie.labels}
                datasets={countsPie.datasets}
                selectedIndex={countsIndex}
                onIndexChange={setCountsIndex}
              />
              <PiePanel
                title="Sum of Investments"
                subtitle="Share by industry (all) or by country (when an industry is selected)"
                labels={sumsPie.labels}
                datasets={sumsPie.datasets}
                selectedIndex={sumsIndex}
                onIndexChange={setSumsIndex}
              />
              <PiePanel
                title="Average Investment Size"
                subtitle="Share by industry (all) or by country (when an industry is selected)"
                labels={averagePie.labels}
                datasets={averagePie.datasets}
                selectedIndex={avgIndex}
                onIndexChange={setAvgIndex}
              />
            </section>
          )}
        </div>
      </div>
    </main>
  );
}

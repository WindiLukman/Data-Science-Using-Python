'use client';

import Sidebar from '../components/Sidebar';
import FaqAccordion from '../components/FaqAccordion';

export default function FaqPage() {
  return (
    <main className="page">
      <div className="page-shell">
        <Sidebar active="faq" />
        <div className="content-column">
          <header className="hero">
            <div className="title">FAQ</div>
            <p className="subtitle">
              Learn which countries are included in GPAI, OECD, and EU27 groupings used across the charts.
            </p>
          </header>
          <FaqAccordion />
        </div>
      </div>
    </main>
  );
}

'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function Sidebar({ active = 'ai-investments' }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className={`sidebar sidebar-left ${collapsed ? 'collapsed' : ''}`}>
      <button className="sidebar-toggle" onClick={() => setCollapsed((c) => !c)} aria-label="Toggle sidebar">
        {collapsed ? '⟩' : '⟨'}
      </button>
      <div className="sidebar-content">
        <div className="sidebar-title">Navigate</div>
        <nav className="sidebar-links">
          <Link className={active === 'ai-investments' ? 'active' : ''} href="/">
            <span className="sidebar-link-text">Number of Investments</span>
          </Link>
          <Link className={active === 'ai-investments-sum' ? 'active' : ''} href="/sum">
            <span className="sidebar-link-text">Sum of Investments</span>
          </Link>
          <Link className={active === 'ai-investments-average' ? 'active' : ''} href="/average">
            <span className="sidebar-link-text">Average Investment Size</span>
          </Link>
          <Link className={active === 'analysis' ? 'active' : ''} href="/analysis">
            <span className="sidebar-link-text">Analysis</span>
          </Link>
          <Link className={active === 'faq' ? 'active' : ''} href="/faq">
            <span className="sidebar-link-text">FAQ</span>
          </Link>
        </nav>
      </div>
    </aside>
  );
}

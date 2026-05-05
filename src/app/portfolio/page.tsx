'use client';

import { useState } from 'react';
import Link from 'next/link';
import './portfolio.css';

type Holding = {
  code: string;
  name: string;
  sector: string;
  shares: number;
  avgCost: number;
  price: number;
  dayChg: number;
  color: string;
};

type Transaction = {
  type: 'buy' | 'sell';
  code: string;
  name: string;
  shares: number;
  price: number;
  date: string;
};

const HOLDINGS: Holding[] = [
  { code: '2330', name: '台積電',   sector: '半導體',    shares: 100, avgCost: 820,  price: 985,  dayChg: 2.3,  color: '#2563eb' },
  { code: '2454', name: '聯發科',   sector: 'IC設計',    shares: 50,  avgCost: 1100, price: 1245, dayChg: 1.8,  color: '#7c3aed' },
  { code: '6669', name: '緯穎',     sector: 'AI雲端',    shares: 30,  avgCost: 1800, price: 2150, dayChg: 4.1,  color: '#ea580c' },
  { code: '2382', name: '廣達',     sector: 'AI伺服器',  shares: 200, avgCost: 250,  price: 298,  dayChg: 3.4,  color: '#16a34a' },
  { code: '2308', name: '台達電',   sector: '電源',      shares: 150, avgCost: 300,  price: 345,  dayChg: 2.1,  color: '#0891b2' },
  { code: '2891', name: '中信金',   sector: '金融',      shares: 500, avgCost: 32,   price: 36.5, dayChg: 0.8,  color: '#9aa0b0' },
];

const TRANSACTIONS: Transaction[] = [
  { type: 'buy',  code: '6669', name: '緯穎',   shares: 10,  price: 2080, date: '2026-04-22' },
  { type: 'sell', code: '2317', name: '鴻海',   shares: 200, price: 182,  date: '2026-04-18' },
  { type: 'buy',  code: '2382', name: '廣達',   shares: 50,  price: 275,  date: '2026-04-15' },
  { type: 'buy',  code: '2454', name: '聯發科', shares: 20,  price: 1180, date: '2026-04-10' },
  { type: 'sell', code: '2308', name: '台達電', shares: 100, price: 330,  date: '2026-04-05' },
];

const PERF_DATA: Record<string, number[]> = {
  '1W': [97.2, 97.8, 98.1, 97.6, 98.4, 99.1, 100],
  '1M': [93.1, 93.8, 94.2, 93.5, 95.1, 95.8, 96.4, 97.0, 97.8, 98.2, 99.1, 100],
  '3M': [85.0, 86.2, 87.1, 88.4, 87.8, 89.2, 90.5, 91.0, 92.3, 93.1, 94.8, 95.6, 96.2, 97.0, 98.1, 99.0, 100],
};

function PerfChart({ data }: { data: number[] }) {
  const w = 276, h = 80;
  const min = Math.min(...data) - 1;
  const max = Math.max(...data) + 0.5;
  const range = max - min;
  const pts = data.map((v, i): [number, number] => [
    (i / (data.length - 1)) * w,
    h - ((v - min) / range) * (h - 8) - 4,
  ]);
  const polyline = pts.map(p => p.join(',')).join(' ');
  const area = `0,${h} ${polyline} ${w},${h}`;
  const last = pts[pts.length - 1];

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: 'block' }}>
      <defs>
        <linearGradient id="pg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor="#2563eb" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={area} fill="url(#pg)" />
      <polyline
        points={polyline} fill="none" stroke="#2563eb"
        strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"
      />
      <circle cx={last[0]} cy={last[1]} r="3.5" fill="#2563eb" />
    </svg>
  );
}

function DonutChart({ holdings, totalValue }: { holdings: Holding[]; totalValue: number }) {
  const r = 70, cx = 90, cy = 90, stroke = 18;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  const slices = holdings.map(h => {
    const val = h.price * h.shares;
    const len = (val / totalValue) * circ;
    const s = { ...h, val, offset, len };
    offset += len;
    return s;
  });

  return (
    <svg className="donut-svg" width={180} height={180} viewBox="0 0 180 180">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#eef0f5" strokeWidth={stroke} />
      {slices.map((s, i) => (
        <circle
          key={i} cx={cx} cy={cy} r={r} fill="none"
          stroke={s.color} strokeWidth={stroke}
          strokeDasharray={`${s.len} ${circ - s.len}`}
          strokeDashoffset={circ * 0.25 - s.offset}
          strokeLinecap="butt"
        />
      ))}
      <text x={cx} y={cy - 8} textAnchor="middle"
        style={{ fontFamily: 'var(--mono)', fontSize: 11, fill: '#9aa0b0' }}>
        總資產
      </text>
      <text x={cx} y={cy + 10} textAnchor="middle"
        style={{ fontFamily: 'var(--mono)', fontSize: 13, fontWeight: 700, fill: '#1a1c1e' }}>
        {(totalValue / 10000).toFixed(1)}萬
      </text>
    </svg>
  );
}

const NAV_ITEMS = [
  {
    id: 'home', label: '首頁', href: '/',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
  },
  {
    id: 'industry', label: '產業', href: '/industry',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="20" height="14" rx="2" />
        <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
        <line x1="12" y1="12" x2="12" y2="16" />
        <line x1="8"  y1="12" x2="16" y2="12" />
      </svg>
    ),
  },
  {
    id: 'portfolio', label: '投資組合', href: '/portfolio',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="20" x2="18" y2="10" />
        <line x1="12" y1="20" x2="12" y2="4"  />
        <line x1="6"  y1="20" x2="6"  y2="14" />
      </svg>
    ),
  },
];

export default function PortfolioPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [perfTab, setPerfTab] = useState('1M');

  const totalValue  = HOLDINGS.reduce((s, h) => s + h.price * h.shares, 0);
  const totalCost   = HOLDINGS.reduce((s, h) => s + h.avgCost * h.shares, 0);
  const totalPnL    = totalValue - totalCost;
  const totalReturn = ((totalPnL / totalCost) * 100).toFixed(2);
  const todayPnL    = HOLDINGS.reduce((s, h) => s + (h.price * h.dayChg / 100) * h.shares, 0);

  const fmt = (n: number) =>
    Math.abs(n) >= 10000
      ? `${(n / 10000).toFixed(2)}萬`
      : n.toLocaleString('zh-TW', { maximumFractionDigits: 0 });

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="portfolio-root">

      {/* ── SIDEBAR ──────────────────────────────────────────────────────── */}
      <div
        className={`sidebar-overlay${sidebarOpen ? ' open' : ''}`}
        onClick={closeSidebar}
      />
      <div className={`sidebar${sidebarOpen ? ' open' : ''}`}>
        <div className="sidebar-top">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="nav-logo">TW</div>
            <span style={{ fontFamily: 'var(--sans)', fontWeight: 700, fontSize: 14, color: '#fff' }}>
              StockBoard
            </span>
          </div>
          <button className="sidebar-close" onClick={closeSidebar} aria-label="關閉選單">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="18" y1="6"  x2="6"  y2="18" />
              <line x1="6"  y1="6"  x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <nav className="sidebar-nav">
          <div className="sidebar-section-label">主選單</div>
          {NAV_ITEMS.map(item => (
            <Link
              key={item.id}
              href={item.href}
              className={`sidebar-item${item.id === 'portfolio' ? ' active' : ''}`}
              onClick={closeSidebar}
            >
              {item.icon}
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div>TWSE · Taiwan Market</div>
          <div>2026-04-30</div>
        </div>
      </div>

      {/* ── TOP NAV ──────────────────────────────────────────────────────── */}
      <nav className="top-nav">
        <div className="nav-brand">
          <button className="nav-menu-btn" onClick={() => setSidebarOpen(true)} aria-label="開啟選單">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="3"  y1="6"  x2="21" y2="6"  />
              <line x1="3"  y1="12" x2="21" y2="12" />
              <line x1="3"  y1="18" x2="21" y2="18" />
            </svg>
          </button>
          <div className="nav-logo">TW</div>
          <div>
            <div className="nav-brand-text">StockBoard</div>
            <div className="nav-brand-sub">Taiwan Market</div>
          </div>
        </div>
        <Link href="/" className="nav-back">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          返回首頁
        </Link>
      </nav>

      {/* ── MAIN ─────────────────────────────────────────────────────────── */}
      <div className="app">

        {/* Page header */}
        <div className="page-header">
          <div>
            <div className="page-title">投資組合</div>
            <div className="page-sub">
              <span className="live-dot" />
              陳信宏的帳戶 · 即時報價 · 2026-04-30
            </div>
          </div>
          <button style={{
            display: 'flex', alignItems: 'center', gap: 8,
            background: 'var(--accent)', color: '#fff', border: 'none',
            borderRadius: 10, padding: '10px 18px', fontFamily: 'var(--sans)',
            fontSize: 13, fontWeight: 600, cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(37,99,235,0.3)',
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="12" y1="5"  x2="12" y2="19" />
              <line x1="5"  y1="12" x2="19" y2="12" />
            </svg>
            新增持股
          </button>
        </div>

        {/* Summary cards */}
        <div className="summary-grid">
          {/* Total market value */}
          <div className="summary-card">
            <div className="sc-icon" style={{ background: 'var(--accent-bg)' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 6v6l4 2" />
              </svg>
            </div>
            <div className="sc-label">總資產市值</div>
            <div className="sc-val">NT${fmt(totalValue)}</div>
            <div className="sc-sub" style={{ color: 'var(--text3)' }}>成本 NT${fmt(totalCost)}</div>
          </div>

          {/* Unrealized P&L */}
          <div className="summary-card">
            <div className="sc-icon" style={{ background: totalPnL >= 0 ? 'var(--up-bg)' : 'var(--down-bg)' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                stroke={totalPnL >= 0 ? 'var(--up)' : 'var(--down)'} strokeWidth="2" strokeLinecap="round">
                <polyline points={totalPnL >= 0 ? '23 6 13.5 15.5 8.5 10.5 1 18' : '23 18 13.5 8.5 8.5 13.5 1 6'} />
                <polyline points={totalPnL >= 0 ? '17 6 23 6 23 12' : '17 18 23 18 23 12'} />
              </svg>
            </div>
            <div className="sc-label">未實現損益</div>
            <div className="sc-val" style={{ color: totalPnL >= 0 ? 'var(--up)' : 'var(--down)' }}>
              {totalPnL >= 0 ? '+' : ''}NT${fmt(totalPnL)}
            </div>
            <div className="sc-sub">
              <span className={`badge ${totalPnL >= 0 ? 'up-bg' : 'down-bg'}`}>
                {Number(totalReturn) >= 0 ? '+' : ''}{totalReturn}%
              </span>
            </div>
          </div>

          {/* Today's P&L */}
          <div className="summary-card">
            <div className="sc-icon" style={{ background: 'var(--orange-bg)' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--orange)" strokeWidth="2" strokeLinecap="round">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
              </svg>
            </div>
            <div className="sc-label">今日損益</div>
            <div className="sc-val" style={{ color: todayPnL >= 0 ? 'var(--up)' : 'var(--down)' }}>
              {todayPnL >= 0 ? '+' : ''}NT${fmt(todayPnL)}
            </div>
            <div className="sc-sub" style={{ color: 'var(--text3)' }}>今日市場表現</div>
          </div>

          {/* Holdings count */}
          <div className="summary-card">
            <div className="sc-icon" style={{ background: 'var(--purple-bg)' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--purple)" strokeWidth="2" strokeLinecap="round">
                <rect x="2" y="3" width="20" height="14" rx="2" />
                <line x1="8"  y1="21" x2="16" y2="21" />
                <line x1="12" y1="17" x2="12" y2="21" />
              </svg>
            </div>
            <div className="sc-label">持股數量</div>
            <div className="sc-val">
              {HOLDINGS.length}{' '}
              <span style={{ fontSize: 13, fontWeight: 400, color: 'var(--text3)' }}>檔</span>
            </div>
            <div className="sc-sub" style={{ color: 'var(--text3)' }}>
              {HOLDINGS.reduce((s, h) => s + h.shares, 0).toLocaleString()} 張持有
            </div>
          </div>
        </div>

        {/* Main two-column grid */}
        <div className="main-grid">

          {/* ── LEFT COLUMN ──────────────────────────────────────────────── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* Holdings table */}
            <div className="card">
              <div className="card-head">
                <div className="card-title">持股明細</div>
                <span className="card-action">匯出 CSV →</span>
              </div>
              <table className="holdings-table">
                <thead>
                  <tr>
                    <th>股票</th>
                    <th className="right">現價 / 成本</th>
                    <th className="right">持股張數</th>
                    <th className="right">市值</th>
                    <th className="right">未實現損益</th>
                    <th className="right">今日漲跌</th>
                    <th className="right">佔比</th>
                  </tr>
                </thead>
                <tbody>
                  {HOLDINGS.map(h => {
                    const val    = h.price * h.shares;
                    const cost   = h.avgCost * h.shares;
                    const pnl    = val - cost;
                    const pnlPct = ((pnl / cost) * 100).toFixed(2);
                    const weight = (val / totalValue * 100).toFixed(1);
                    const isUp    = pnl >= 0;
                    const isDayUp = h.dayChg >= 0;
                    return (
                      <tr key={h.code}>
                        <td>
                          <div className="ticker-block">
                            <div className="ticker-dot" style={{ background: h.color }} />
                            <div>
                              <div className="ticker-code">{h.code}</div>
                              <div className="ticker-name-sm">{h.name}</div>
                              <div className="ticker-sector-sm">{h.sector}</div>
                            </div>
                          </div>
                        </td>
                        <td className="right">
                          <div className="price-cell">NT${h.price.toLocaleString()}</div>
                          <div className="price-cost">均 {h.avgCost.toLocaleString()}</div>
                        </td>
                        <td className="right">
                          <div style={{ fontFamily: 'var(--mono)', fontSize: 13, fontWeight: 700 }}>{h.shares}</div>
                          <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text3)' }}>張</div>
                        </td>
                        <td className="right">
                          <div style={{ fontFamily: 'var(--mono)', fontSize: 13, fontWeight: 700 }}>
                            NT${fmt(val)}
                          </div>
                        </td>
                        <td className="right">
                          <div className={`pnl-val ${isUp ? 'up' : 'down'}`}>
                            {isUp ? '+' : ''}NT${fmt(pnl)}
                          </div>
                          <div className={`pnl-pct ${isUp ? 'up-bg' : 'down-bg'}`}>
                            {isUp ? '+' : ''}{pnlPct}%
                          </div>
                        </td>
                        <td className="right">
                          <span className={`day-chg ${isDayUp ? 'up-bg' : 'down-bg'}`}>
                            {isDayUp ? '▲' : '▼'} {Math.abs(h.dayChg).toFixed(2)}%
                          </span>
                        </td>
                        <td className="right">
                          <div className="weight-bar-wrap" style={{ justifyContent: 'flex-end' }}>
                            <div className="weight-bar-bg">
                              <div className="weight-bar-fill" style={{ width: `${weight}%`, background: h.color }} />
                            </div>
                            <span className="weight-pct">{weight}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Recent transactions */}
            <div className="card">
              <div className="card-head">
                <div className="card-title">近期交易</div>
                <span className="card-action">查看全部 →</span>
              </div>
              <div className="txn-list">
                {TRANSACTIONS.map((t, i) => {
                  const isBuy  = t.type === 'buy';
                  const amount = t.price * t.shares;
                  return (
                    <div key={i} className="txn-row">
                      <div className="txn-icon" style={{
                        background: isBuy ? 'var(--up-bg)'   : 'var(--down-bg)',
                        color:      isBuy ? 'var(--up)'      : 'var(--down)',
                      }}>
                        {isBuy ? '買' : '賣'}
                      </div>
                      <div className="txn-info">
                        <div className="txn-name">{t.code} {t.name}</div>
                        <div className="txn-date">{t.date} · {t.shares}張 @ NT${t.price.toLocaleString()}</div>
                      </div>
                      <div className="txn-amount">
                        <div className={`txn-val ${isBuy ? 'down' : 'up'}`}>
                          {isBuy ? '-' : '+'}NT${fmt(amount)}
                        </div>
                        <div className="txn-shares">{isBuy ? '買入' : '賣出'}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ── RIGHT COLUMN ─────────────────────────────────────────────── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* Asset allocation donut */}
            <div className="card">
              <div className="card-head">
                <div className="card-title">資產配置</div>
              </div>
              <div className="donut-wrap">
                <DonutChart holdings={HOLDINGS} totalValue={totalValue} />
                <div className="donut-legend">
                  {HOLDINGS.map(h => {
                    const val = h.price * h.shares;
                    const pct = (val / totalValue * 100).toFixed(1);
                    return (
                      <div key={h.code} className="legend-row">
                        <div className="legend-name">
                          <div className="legend-dot" style={{ background: h.color }} />
                          {h.name}
                        </div>
                        <span className="legend-pct">{pct}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Performance chart */}
            <div className="card">
              <div className="perf-header">
                <div className="card-title">績效走勢</div>
                <div className="perf-tabs">
                  {(['1W', '1M', '3M'] as const).map(t => (
                    <button
                      key={t}
                      className={`perf-tab${perfTab === t ? ' active' : ''}`}
                      onClick={() => setPerfTab(t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div className="perf-wrap">
                <div style={{
                  display: 'flex', justifyContent: 'space-between',
                  alignItems: 'baseline', marginBottom: 10,
                }}>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 20, fontWeight: 700, color: 'var(--up)' }}>
                    +{(
                      PERF_DATA[perfTab][PERF_DATA[perfTab].length - 1] -
                      PERF_DATA[perfTab][0]
                    ).toFixed(1)}%
                  </span>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text3)' }}>
                    期間報酬
                  </span>
                </div>
                <PerfChart data={PERF_DATA[perfTab]} />
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

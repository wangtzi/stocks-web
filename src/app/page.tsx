'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import './taiwan-stocks.css';

// ── Data ──────────────────────────────────────────────────────────────────────

const TRENDING = [
  {
    code: '2330', name: '台積電', nameEn: 'TSMC', sector: '半導體',
    price: 985, prev: 962, high: 991, low: 958,
    vol: '84,231', mktCap: '25.5T',
    sparkData: [940,948,952,945,960,955,968,972,965,975,978,985],
    rank: 1,
  },
  {
    code: '2454', name: '聯發科', nameEn: 'MediaTek', sector: 'IC設計',
    price: 1245, prev: 1220, high: 1260, low: 1215,
    vol: '32,180', mktCap: '1.97T',
    sparkData: [1180,1195,1210,1200,1215,1218,1225,1230,1222,1238,1240,1245],
    rank: 2,
  },
  {
    code: '2317', name: '鴻海', nameEn: 'Hon Hai', sector: '電子製造',
    price: 178, prev: 182, high: 185, low: 176,
    vol: '121,450', mktCap: '2.47T',
    sparkData: [188,185,183,180,181,179,184,182,180,178,177,178],
    rank: 3,
  },
  {
    code: '6488', name: '環球晶', nameEn: 'GlobalWafers', sector: '矽晶圓',
    price: 398, prev: 381, high: 405, low: 390,
    vol: '18,920', mktCap: '0.31T',
    sparkData: [365,370,368,375,380,378,385,390,388,392,395,398],
    rank: 4,
  },
] as const;

const REVENUE_TICKERS = [
  { code: '2308', name: '台達電', nameEn: 'Delta Electronics', sector: '電源',
    rev: [{ m: 'Feb', v: 32.1 }, { m: 'Mar', v: 35.8 }, { m: 'Apr', v: 39.4 }],
    yoy: 18.2, mom2: 9.4, price: 345, chg: 2.1 },
  { code: '3034', name: '聯詠', nameEn: 'Novatek', sector: 'IC設計',
    rev: [{ m: 'Feb', v: 8.2 }, { m: 'Mar', v: 9.1 }, { m: 'Apr', v: 10.3 }],
    yoy: 22.8, mom2: 13.2, price: 610, chg: 1.6 },
  { code: '2382', name: '廣達', nameEn: 'Quanta', sector: 'AI伺服器',
    rev: [{ m: 'Feb', v: 105.4 }, { m: 'Mar', v: 118.2 }, { m: 'Apr', v: 132.6 }],
    yoy: 31.5, mom2: 12.2, price: 298, chg: 3.4 },
  { code: '6669', name: '緯穎', nameEn: 'Wiwynn', sector: 'AI雲端',
    rev: [{ m: 'Feb', v: 56.3 }, { m: 'Mar', v: 68.1 }, { m: 'Apr', v: 79.8 }],
    yoy: 45.3, mom2: 17.2, price: 2150, chg: 4.1 },
  { code: '3711', name: '日月光投控', nameEn: 'ASE Technology', sector: '封測',
    rev: [{ m: 'Feb', v: 62.8 }, { m: 'Mar', v: 67.5 }, { m: 'Apr', v: 71.2 }],
    yoy: 14.6, mom2: 5.5, price: 148, chg: 1.2 },
  { code: '2891', name: '中信金', nameEn: 'CTBC Financial', sector: '金融',
    rev: [{ m: 'Feb', v: 18.9 }, { m: 'Mar', v: 21.4 }, { m: 'Apr', v: 24.1 }],
    yoy: 12.1, mom2: 12.6, price: 36.5, chg: 0.8 },
];

const CHIP_DATA: Record<string, {
  foreign: { net: number; streak: number[] };
  trust:   { net: number; streak: number[] };
  dealer:  { net: number; streak: number[] };
  foreignHold: number; days: number; signal: string;
}> = {
  '2308': { foreign: { net: 15420, streak: [1,1,1,1,1,0,1,1,1,1] }, trust: { net: 3200, streak: [1,1,1,0,1,1,1,1,0,1] }, dealer: { net: -820, streak: [0,0,1,0,0,1,0,0,1,0] }, foreignHold: 52.3, days: 6, signal: 'strong-buy' },
  '3034': { foreign: { net: 8810,  streak: [1,1,0,1,1,1,1,1,1,1] }, trust: { net: 5600, streak: [1,1,1,1,1,0,1,1,1,1] }, dealer: { net: 1200, streak: [1,0,1,1,0,1,1,0,1,1] }, foreignHold: 61.8, days: 8, signal: 'strong-buy' },
  '2382': { foreign: { net: 42100, streak: [1,1,1,1,0,1,1,1,1,1] }, trust: { net: 18300, streak: [1,1,1,0,1,1,1,1,1,0] }, dealer: { net: 4200, streak: [0,1,1,1,0,1,0,1,1,1] }, foreignHold: 47.2, days: 9, signal: 'strong-buy' },
  '6669': { foreign: { net: 22500, streak: [1,1,1,1,1,1,1,0,1,1] }, trust: { net: 9800, streak: [1,1,1,1,1,1,0,1,1,1] }, dealer: { net: 3100, streak: [1,1,0,1,1,1,1,1,0,1] }, foreignHold: 38.6, days: 8, signal: 'strong-buy' },
  '3711': { foreign: { net: 9200,  streak: [1,1,0,1,1,0,1,1,1,1] }, trust: { net: -1400, streak: [0,0,1,0,1,0,0,1,0,0] }, dealer: { net: 2800, streak: [1,0,1,1,1,0,1,0,1,1] }, foreignHold: 44.1, days: 5, signal: 'buy' },
  '2891': { foreign: { net: 5600,  streak: [1,0,1,1,0,1,0,1,1,1] }, trust: { net: 2200, streak: [1,1,0,0,1,1,0,1,1,0] }, dealer: { net: -380, streak: [0,1,0,0,1,0,1,0,0,1] }, foreignHold: 29.4, days: 4, signal: 'buy' },
};

// ── Sub-components ────────────────────────────────────────────────────────────

function Sparkline({ data, color, height = 42 }: { data: readonly number[]; color: string; height?: number }) {
  const w = 100, h = height;
  const min = Math.min(...data), max = Math.max(...data);
  const range = max - min || 1;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / range) * (h - 4) - 2;
    return `${x},${y}`;
  });
  const polyline = pts.join(' ');
  const area = `0,${h} ${polyline} ${w},${h}`;
  const gradId = `sg-${color.replace('#', '')}`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ width: '100%', height }}>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={area} fill={`url(#${gradId})`} />
      <polyline points={polyline} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

function DonutRing({ pct, size = 52, color }: { pct: number; size?: number; color: string }) {
  const r = 20, cx = 26, cy = 26;
  const circ = 2 * Math.PI * r;
  const fill = (pct / 100) * circ;
  return (
    <svg width={size} height={size} viewBox="0 0 52 52">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth="5" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="5"
        strokeDasharray={`${fill} ${circ - fill}`}
        strokeDashoffset={circ * 0.25}
        strokeLinecap="round" />
      <text x={cx} y={cy + 4} textAnchor="middle" fill={color}
        style={{ fontSize: '9px', fontFamily: 'var(--font-ibm-plex-mono, monospace)' }}>{pct}%</text>
    </svg>
  );
}

function TrendingCard({ t }: { t: typeof TRENDING[number] }) {
  const change = t.price - t.prev;
  const pct = ((change / t.prev) * 100).toFixed(2);
  const isUp = change >= 0;
  const color = isUp ? '#16a34a' : '#dc2626';
  return (
    <div className={`ticker-card rank-${t.rank}`}>
      <div className="card-top">
        <div>
          <div className="ticker-code">{t.code}</div>
          <div className="ticker-name">{t.name}</div>
          <div className="ticker-sector">{t.nameEn} · {t.sector}</div>
        </div>
        <div className="vol-badge">Vol {t.vol}</div>
      </div>
      <div className="sparkline-wrap">
        <Sparkline data={t.sparkData} color={color} />
      </div>
      <div className="card-price">NT${t.price.toLocaleString()}</div>
      <div className={`card-change ${isUp ? 'up' : 'down'}`}>
        <span>{isUp ? '▲' : '▼'} {Math.abs(change)}</span>
        <span>{isUp ? '+' : ''}{pct}%</span>
      </div>
      <div className="card-stats">
        <div className="stat-item">
          <div className="stat-label">High</div>
          <div className="stat-value">{t.high}</div>
        </div>
        <div className="stat-item">
          <div className="stat-label">Low</div>
          <div className="stat-value">{t.low}</div>
        </div>
        <div className="stat-item">
          <div className="stat-label">Mkt Cap</div>
          <div className="stat-value">{t.mktCap}</div>
        </div>
        <div className="stat-item">
          <div className="stat-label">Rank</div>
          <div className="stat-value"># {t.rank}</div>
        </div>
      </div>
    </div>
  );
}

function RevenueRow({ t, maxYoy }: { t: typeof REVENUE_TICKERS[number]; maxYoy: number }) {
  const barW = Math.min((t.yoy / maxYoy) * 100, 100);
  return (
    <tr>
      <td>
        <span className="rev-ticker-code">{t.code}</span>
        <span className="rev-ticker-name">{t.name}</span>
      </td>
      <td className="right" style={{ color: 'var(--text2)', fontSize: 11 }}>{t.sector}</td>
      <td className="right">
        {t.rev.map((r, i) => (
          <span key={r.m} style={{ marginLeft: i > 0 ? 12 : 0, color: 'var(--text2)' }}>
            <span style={{ color: 'var(--text3)', fontSize: 9 }}>{r.m} </span>
            {r.v}B
          </span>
        ))}
      </td>
      <td className="right">
        <div className="mom-arrows">
          {t.rev.slice(1).map((_, i) => (
            <span key={i} className="arrow-up">↑</span>
          ))}
          <span className="arrow-up">↑</span>
        </div>
      </td>
      <td className="right">
        <div className="rev-bar-wrap" style={{ justifyContent: 'flex-end' }}>
          <div className="rev-bar-bg">
            <div className="rev-bar-fill" style={{ width: `${barW}%` }} />
          </div>
          <span className="rev-pct">+{t.yoy}%</span>
        </div>
      </td>
      <td className="right">
        <span className="rev-pct">+{t.mom2}%</span>
      </td>
      <td className="right" style={{ color: t.chg >= 0 ? 'var(--up)' : 'var(--down)', fontWeight: 600 }}>
        {t.chg >= 0 ? '+' : ''}{t.chg}%
      </td>
      <td className="center">
        <span className="streak-badge">2M ↑↑</span>
      </td>
    </tr>
  );
}

function ChipBar({ label, net, maxAbs }: { label: string; net: number; maxAbs: number }) {
  const pct = Math.min(Math.abs(net) / maxAbs, 1) * 50;
  const isPos = net >= 0;
  const fmt = (n: number) => {
    const abs = Math.abs(n);
    const s = abs >= 10000 ? `${(abs / 10000).toFixed(1)}萬` : abs.toLocaleString();
    return (n >= 0 ? '+' : '-') + s;
  };
  return (
    <div className="chip-bar-row">
      <span className="chip-bar-label">{label}</span>
      <div className="chip-bar-track">
        <div className="chip-bar-center" />
        <div className={`chip-bar-fill ${isPos ? 'pos' : 'neg'}`} style={{ width: `${pct}%` }} />
      </div>
      <span className={`chip-bar-num ${isPos ? 'up' : 'down'}`}>{fmt(net)}</span>
    </div>
  );
}

function ChipRow({ t, chip }: { t: typeof REVENUE_TICKERS[number]; chip: typeof CHIP_DATA[string] }) {
  const [open, setOpen] = useState(false);
  const maxAbs = Math.max(Math.abs(chip.foreign.net), Math.abs(chip.trust.net), Math.abs(chip.dealer.net));

  const fmtK = (n: number) => {
    const abs = Math.abs(n);
    const s = abs >= 10000 ? `${(abs / 10000).toFixed(1)}萬` : abs.toLocaleString();
    return (n >= 0 ? '+' : '-') + s + '張';
  };

  const signalLabels: Record<string, string> = { 'strong-buy': '強力買超', buy: '買超', neutral: '觀望' };

  return (
    <div className="chip-row" onClick={() => setOpen(o => !o)}>
      <div className="chip-header">
        <div className="chip-ticker">
          <div className="chip-code">{t.code}</div>
          <div className="chip-name">{t.name}</div>
        </div>
        <div>
          <div className="chip-col-label">外資 Foreign</div>
          <div className={`chip-col-val ${chip.foreign.net >= 0 ? 'up' : 'down'}`}>{fmtK(chip.foreign.net)}</div>
        </div>
        <div>
          <div className="chip-col-label">投信 Trust</div>
          <div className={`chip-col-val ${chip.trust.net >= 0 ? 'up' : 'down'}`}>{fmtK(chip.trust.net)}</div>
        </div>
        <div>
          <div className="chip-col-label">自營商 Dealer</div>
          <div className={`chip-col-val ${chip.dealer.net >= 0 ? 'up' : 'down'}`}>{fmtK(chip.dealer.net)}</div>
        </div>
        <div className="chip-signal">
          <span className={`signal-badge ${chip.signal}`}>{signalLabels[chip.signal]}</span>
          <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text3)', marginTop: 6 }}>
            {open ? '收起 ▲' : '展開 ▼'}
          </span>
        </div>
      </div>

      {open && (
        <div className="chip-body">
          <div>
            <div className="chip-col-label" style={{ marginBottom: 8 }}>近10日動向</div>
            <div className="consec-days">
              {chip.foreign.streak.map((d, i) => (
                <div key={i} className={`day-dot ${d === 1 ? 'buy' : 'sell'}`} title={d === 1 ? '買超' : '賣超'} />
              ))}
            </div>
            <div className="consec-label">外資連買 {chip.days} 日</div>
          </div>
          <div className="chip-bars" style={{ gridColumn: '2 / 5' }}>
            <ChipBar label="外資" net={chip.foreign.net} maxAbs={maxAbs} />
            <ChipBar label="投信" net={chip.trust.net} maxAbs={maxAbs} />
            <ChipBar label="自營" net={chip.dealer.net} maxAbs={maxAbs} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <DonutRing pct={chip.foreignHold} size={52} color="var(--accent)" />
            <div style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--text3)', textAlign: 'center' }}>
              外資持股
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const fmt = () => new Date().toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setTimeStr(fmt());
    const id = setInterval(() => setTimeStr(fmt()), 1000);
    return () => clearInterval(id);
  }, []);

  const maxYoy = Math.max(...REVENUE_TICKERS.map(t => t.yoy));

  const navItems = [
    { id: 'home',      label: '首頁',     href: '/',           active: true },
    { id: 'industry',  label: '產業',     href: '/industry',   active: false },
    { id: 'portfolio', label: '投資組合', href: '/portfolio',  active: false },
  ];

  const navIcons = {
    home: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
    industry: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><line x1="12" y1="12" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>,
    portfolio: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
  };

  return (
    <div className="ts-root">
      {/* SIDEBAR OVERLAY */}
      <div className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`} onClick={() => setSidebarOpen(false)} />

      {/* SIDEBAR */}
      <div className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-top">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="nav-logo">TW</div>
            <span style={{ fontFamily: 'var(--sans)', fontWeight: 700, fontSize: 14, color: '#ffffff' }}>StockBoard</span>
          </div>
          <button className="sidebar-close" onClick={() => setSidebarOpen(false)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <nav className="sidebar-nav">
          <div className="sidebar-section-label">主選單</div>
          {navItems.map(item => (
            <Link key={item.id} href={item.href}
              className={`sidebar-item ${item.active ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}>
              {navIcons[item.id as keyof typeof navIcons]}
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div>TWSE · Taiwan Market</div>
          <div>2026-04-30</div>
        </div>
      </div>

      {/* TOP NAV */}
      <nav className="top-nav">
        <div className="nav-brand">
          <button className="nav-menu-btn" onClick={() => setSidebarOpen(true)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          </button>
          <div className="nav-logo">TW</div>
          <div>
            <div className="nav-brand-text">StockBoard</div>
            <div className="nav-brand-sub">Taiwan Market</div>
          </div>
        </div>
        <div className="nav-right">
          <div className="nav-user">
            <div className="nav-avatar">陳</div>
            <div className="nav-user-info">
              <div className="nav-user-name">陳信宏</div>
              <div className="nav-user-role">Pro Trader</div>
            </div>
          </div>
          <div className="nav-divider" />
          <button className="nav-logout">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            登出
          </button>
        </div>
      </nav>

      {/* MAIN */}
      <div className="app">
        {/* HEADER */}
        <div className="header">
          <div className="header-left">
            <h1>TWSE · Taiwan Stock Exchange</h1>
            <h2>市場概覽 Market Overview</h2>
          </div>
          <div className="header-right">
            <div className="header-badge">2026-04-30 {timeStr}</div>
            <div className="taiex-badge">
              <span className="live-dot" />
              加權指數 TAIEX
              <span style={{ color: 'var(--up)', fontWeight: 700 }}>21,482 ▲ 0.82%</span>
            </div>
          </div>
        </div>

        {/* SECTION 1 — TRENDING */}
        <div className="section">
          <div className="section-header">
            <span className="section-num">01</span>
            <span className="section-title">熱門個股 Trending Tickers</span>
            <span className="section-sub">成交量前四名 · Top 4 by Volume</span>
          </div>
          <div className="trending-grid">
            {TRENDING.map(t => <TrendingCard key={t.code} t={t} />)}
          </div>
        </div>

        {/* SECTION 2 — REVENUE */}
        <div className="section">
          <div className="section-header">
            <span className="section-num">02</span>
            <span className="section-title">月營收連續成長 Ascending Monthly Revenue</span>
            <span className="section-sub">連續 2 個月 MoM 正成長</span>
          </div>
          <div className="revenue-table-wrap">
            <table className="rev-table">
              <thead>
                <tr>
                  <th>股票 Ticker</th>
                  <th className="right">產業</th>
                  <th className="right">月營收 (十億 NT$)</th>
                  <th className="right">MoM趨勢</th>
                  <th className="right">YoY 年增率</th>
                  <th className="right">2M MoM增率</th>
                  <th className="right">股價漲幅</th>
                  <th className="center">成長條件</th>
                </tr>
              </thead>
              <tbody>
                {REVENUE_TICKERS.map(t => (
                  <RevenueRow key={t.code} t={t} maxYoy={maxYoy} />
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* SECTION 3 — CHIP */}
        <div className="section">
          <div className="section-header">
            <span className="section-num">03</span>
            <span className="section-title">籌碼分析 Chip Analysis</span>
            <span className="section-sub">三大法人動向 · 點擊展開詳細 Click to expand</span>
          </div>
          <div className="chip-grid">
            {REVENUE_TICKERS.map(t => (
              <ChipRow key={t.code} t={t} chip={CHIP_DATA[t.code]} />
            ))}
          </div>
        </div>

        {/* FOOTER */}
        <div className="footer">
          <span>資料來源：台灣證券交易所 TWSE · 僅供參考，不構成投資建議</span>
          <span>© 2026 Market Overview · Updated {timeStr}</span>
        </div>
      </div>
    </div>
  );
}

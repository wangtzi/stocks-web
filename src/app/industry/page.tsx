'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import './industry.css';

// ── Sector data ───────────────────────────────────────────────────────────────

const SECTORS = [
  { id: 'semi',    name: '半導體',     nameEn: 'Semiconductors',        mktCap: 42.8, chg: +3.21, vol: '182,430', tickers: ['2330','2454','3711','2303'] },
  { id: 'elec',    name: '電子零組件', nameEn: 'Electronic Components', mktCap: 18.4, chg: +1.85, vol: '94,210',  tickers: ['2317','2382','2354','3008'] },
  { id: 'finance', name: '金融',       nameEn: 'Financials',            mktCap: 14.2, chg: +0.62, vol: '71,880',  tickers: ['2891','2882','2881','2884'] },
  { id: 'pc',      name: '電腦週邊',   nameEn: 'PC & Peripherals',      mktCap: 11.6, chg: +2.44, vol: '58,340',  tickers: ['2382','2353','3231','2379'] },
  { id: 'ai',      name: 'AI伺服器',   nameEn: 'AI Servers',            mktCap: 9.8,  chg: +4.78, vol: '42,110',  tickers: ['6669','3231','2382','4938'] },
  { id: 'comm',    name: '通信網路',   nameEn: 'Communications',        mktCap: 8.3,  chg: -0.44, vol: '38,200',  tickers: ['2412','4904','3045','2498'] },
  { id: 'opto',    name: '光電',       nameEn: 'Optoelectronics',       mktCap: 7.1,  chg: -1.22, vol: '31,450',  tickers: ['2409','3481','2395','3042'] },
  { id: 'chem',    name: '化學',       nameEn: 'Chemicals',             mktCap: 6.4,  chg: +0.38, vol: '28,900',  tickers: ['1326','1303','1301','1402'] },
  { id: 'steel',   name: '鋼鐵',       nameEn: 'Steel',                 mktCap: 5.8,  chg: -2.10, vol: '26,770',  tickers: ['2002','2006','2010','2014'] },
  { id: 'bio',     name: '生技醫療',   nameEn: 'Biotech',               mktCap: 5.2,  chg: +1.55, vol: '24,100',  tickers: ['4766','6446','1786','4711'] },
  { id: 'ship',    name: '航運',       nameEn: 'Shipping',              mktCap: 4.6,  chg: -3.42, vol: '22,580',  tickers: ['2603','2615','2609','2610'] },
  { id: 'elecm',   name: '電機機械',   nameEn: 'Electrical Machinery',  mktCap: 4.1,  chg: +0.91, vol: '19,340',  tickers: ['1504','1503','1507','2308'] },
  { id: 'plastic', name: '塑膠',       nameEn: 'Plastics',              mktCap: 3.8,  chg: -0.76, vol: '17,900',  tickers: ['1301','1303','1308','1310'] },
  { id: 'food',    name: '食品',       nameEn: 'Food & Beverage',       mktCap: 3.2,  chg: +0.28, vol: '15,120',  tickers: ['1216','1201','1210','1225'] },
  { id: 'cons',    name: '建材營造',   nameEn: 'Construction',          mktCap: 2.8,  chg: -1.04, vol: '13,440',  tickers: ['2515','2511','2530','2535'] },
  { id: 'tour',    name: '觀光餐旅',   nameEn: 'Tourism',               mktCap: 2.1,  chg: +0.55, vol: '9,870',   tickers: ['2704','2706','2722','2731'] },
  { id: 'text',    name: '紡織',       nameEn: 'Textiles',              mktCap: 1.9,  chg: -0.33, vol: '8,220',   tickers: ['1402','1434','1440','1441'] },
  { id: 'oil',     name: '油電燃氣',   nameEn: 'Oil & Gas',             mktCap: 1.6,  chg: +0.12, vol: '7,100',   tickers: ['6505','9907','1605','5522'] },
];

type Sector = typeof SECTORS[number];

interface Cell extends Sector {
  x: number; y: number; w: number; h: number; value: number;
}

// ── Squarified treemap ────────────────────────────────────────────────────────

function squarify(items: (Sector & { value: number })[], x: number, y: number, w: number, h: number): Cell[] {
  if (!items.length) return [];
  const total = items.reduce((s, d) => s + d.value, 0);
  const results: Cell[] = [];

  function layoutRow(row: typeof items, rx: number, ry: number, rw: number, rh: number, vertical: boolean) {
    const rowTotal = row.reduce((s, d) => s + d.value, 0);
    let pos = vertical ? ry : rx;
    for (const d of row) {
      const frac = d.value / rowTotal;
      const cell = vertical
        ? { ...d, x: rx, y: pos, w: (rowTotal / total) * rw, h: frac * rh }
        : { ...d, x: pos, y: ry, w: frac * rw, h: (rowTotal / total) * rh };
      results.push(cell as Cell);
      pos += vertical ? frac * rh : frac * rw;
    }
  }

  function worst(row: typeof items, side: number) {
    const s = row.reduce((a, d) => a + d.value, 0);
    const max = Math.max(...row.map(d => d.value));
    const min = Math.min(...row.map(d => d.value));
    return Math.max((side * side * max) / (s * s), (s * s) / (side * side * min));
  }

  function recurse(rest: typeof items, cx: number, cy: number, cw: number, ch: number) {
    if (!rest.length) return;
    const vertical = cw >= ch;
    const side = vertical ? ch : cw;
    let row: typeof items = [];
    let remaining = [...rest];
    while (remaining.length) {
      const next = remaining[0];
      const tryRow = [...row, next];
      if (!row.length || worst(tryRow, side) <= worst(row, side)) {
        row = tryRow;
        remaining = remaining.slice(1);
      } else {
        const rowTotal = row.reduce((s, d) => s + d.value, 0);
        const restTotal = remaining.reduce((s, d) => s + d.value, 0);
        const frac = rowTotal / (rowTotal + restTotal);
        layoutRow(row, cx, cy, cw, ch, vertical);
        if (vertical) recurse(remaining, cx + frac * cw, cy, cw * (1 - frac), ch);
        else recurse(remaining, cx, cy + frac * ch, cw, ch * (1 - frac));
        return;
      }
    }
    layoutRow(row, cx, cy, cw, ch, vertical);
  }

  const scale = (w * h) / total;
  const scaled = items.map(d => ({ ...d, value: d.value * scale }));
  recurse(scaled, x, y, w, h);
  return results;
}

// ── Color helpers ─────────────────────────────────────────────────────────────

function chgColor(chg: number): string {
  const abs = Math.abs(chg);
  if (chg > 0) {
    if (abs > 4) return '#14532d';
    if (abs > 2) return '#166534';
    if (abs > 1) return '#16a34a';
    return '#4ade80';
  } else if (chg < 0) {
    if (abs > 3) return '#7f1d1d';
    if (abs > 2) return '#991b1b';
    if (abs > 1) return '#dc2626';
    return '#f87171';
  }
  return '#94a3b8';
}

function textColor(chg: number): string {
  const abs = Math.abs(chg);
  if (chg > 0) return abs > 1 ? '#ffffff' : '#14532d';
  if (chg < 0) return abs > 1 ? '#ffffff' : '#7f1d1d';
  return '#475569';
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function IndustryPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sortMode, setSortMode] = useState<'mktcap' | 'chg'>('mktcap');
  const [filter, setFilter] = useState<'all' | 'up' | 'down'>('all');
  const [tooltip, setTooltip] = useState<{ x: number; y: number; cell: Cell } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ w: 1100, h: 580 });

  useEffect(() => {
    const update = () => {
      if (containerRef.current) {
        const w = containerRef.current.clientWidth;
        setDims({ w, h: Math.max(480, Math.min(640, w * 0.52)) });
      }
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const filteredSectors = SECTORS.filter(s => {
    if (filter === 'up') return s.chg > 0;
    if (filter === 'down') return s.chg < 0;
    return true;
  });

  const sorted = [...filteredSectors].sort((a, b) =>
    sortMode === 'chg' ? Math.abs(b.chg) - Math.abs(a.chg) : b.mktCap - a.mktCap
  );

  const items = sorted.map(s => ({ ...s, value: sortMode === 'chg' ? Math.abs(s.chg) + 0.5 : s.mktCap }));
  const GAP = 3;
  const cells = squarify(items, GAP, GAP, dims.w - GAP * 2, dims.h - GAP * 2);

  const risingCount = SECTORS.filter(s => s.chg > 0).length;
  const fallingCount = SECTORS.filter(s => s.chg < 0).length;
  const avgChg = (SECTORS.reduce((s, d) => s + d.chg, 0) / SECTORS.length).toFixed(2);

  const handleMouseMove = useCallback((e: React.MouseEvent, cell: Cell) => {
    setTooltip({ x: e.clientX + 14, y: e.clientY - 10, cell });
  }, []);
  const handleMouseLeave = useCallback(() => setTooltip(null), []);

  const navItems = [
    { id: 'home',      label: '首頁',     href: '/' },
    { id: 'industry',  label: '產業',     href: '/industry',  active: true },
    { id: 'portfolio', label: '投資組合', href: '/portfolio' },
  ];

  const navIcons = {
    home: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
    industry: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><line x1="12" y1="12" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>,
    portfolio: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
  };

  return (
    <div className="industry-root">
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
              className={`sidebar-item ${'active' in item && item.active ? 'active' : ''}`}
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
        <Link href="/" className="nav-back">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="15 18 9 12 15 6"/></svg>
          返回首頁
        </Link>
      </nav>

      {/* MAIN */}
      <div className="app">
        <div className="page-header">
          <div>
            <div className="page-title">產業 Heatmap</div>
            <div className="page-sub">台灣股市各產業漲跌幅 · 區塊大小依市值 · 2026-04-30</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="legend">
              <span>跌</span>
              <div className="legend-bar">
                {['#7f1d1d','#991b1b','#dc2626','#f87171','#94a3b8','#4ade80','#16a34a','#166534','#14532d'].map((c, i) => (
                  <div key={i} style={{ flex: 1, background: c }} />
                ))}
              </div>
              <span>漲</span>
            </div>
          </div>
        </div>

        {/* FILTER BAR */}
        <div className="filter-bar">
          <span className="filter-label">排序：</span>
          <button className={`filter-btn ${sortMode === 'mktcap' ? 'active' : ''}`} onClick={() => setSortMode('mktcap')}>市值大小</button>
          <button className={`filter-btn ${sortMode === 'chg' ? 'active' : ''}`} onClick={() => setSortMode('chg')}>漲跌幅</button>
          <span className="filter-label" style={{ marginLeft: 16 }}>篩選：</span>
          <button className={`filter-btn ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>全部</button>
          <button className={`filter-btn ${filter === 'up' ? 'active' : ''}`} onClick={() => setFilter('up')}>上漲</button>
          <button className={`filter-btn ${filter === 'down' ? 'active' : ''}`} onClick={() => setFilter('down')}>下跌</button>
        </div>

        {/* TREEMAP */}
        <div className="treemap-wrap" ref={containerRef}>
          <svg className="treemap-svg" width={dims.w} height={dims.h} viewBox={`0 0 ${dims.w} ${dims.h}`}>
            {cells.map((cell) => {
              const bg = chgColor(cell.chg);
              const tc = textColor(cell.chg);
              const showName = cell.w > 70 && cell.h > 50;
              const showSub  = cell.w > 100 && cell.h > 80;
              const showChg  = cell.w > 60 && cell.h > 65;
              const isLarge  = cell.w > 160 && cell.h > 120;
              return (
                <g key={cell.id} className="tm-cell"
                  onMouseMove={e => handleMouseMove(e, cell)}
                  onMouseLeave={handleMouseLeave}>
                  <rect
                    x={cell.x} y={cell.y}
                    width={Math.max(0, cell.w - GAP)}
                    height={Math.max(0, cell.h - GAP)}
                    rx={8} ry={8} fill={bg}
                  />
                  {showName && (
                    <text x={cell.x + 12} y={cell.y + (isLarge ? 28 : 20)}
                      fill={tc} fontSize={isLarge ? 18 : cell.w > 120 ? 14 : 11}
                      fontWeight="700" fontFamily="'DM Sans', sans-serif"
                      style={{ userSelect: 'none' }}>
                      {cell.name}
                    </text>
                  )}
                  {showSub && (
                    <text x={cell.x + 12} y={cell.y + (isLarge ? 46 : 36)}
                      fill={tc} fontSize={isLarge ? 11 : 9}
                      fontFamily="'IBM Plex Mono', monospace" opacity="0.65"
                      style={{ userSelect: 'none' }}>
                      {cell.nameEn}
                    </text>
                  )}
                  {showChg && (
                    <text
                      x={cell.x + 12}
                      y={cell.y + (isLarge
                        ? (showSub ? 72 : 60)
                        : (showName ? (cell.h > 70 ? cell.h - 18 + cell.y - cell.y : 38) : 22))}
                      fill={tc} fontSize={isLarge ? 24 : cell.w > 100 ? 16 : 12}
                      fontWeight="700" fontFamily="'IBM Plex Mono', monospace"
                      style={{ userSelect: 'none' }}>
                      {cell.chg > 0 ? '+' : ''}{cell.chg.toFixed(2)}%
                    </text>
                  )}
                  {isLarge && (
                    <text x={cell.x + 12} y={cell.y + cell.h - 28}
                      fill={tc} fontSize={11}
                      fontFamily="'IBM Plex Mono', monospace" opacity="0.6"
                      style={{ userSelect: 'none' }}>
                      市值 NT${cell.mktCap}T
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* SUMMARY STRIP */}
        <div className="summary-strip">
          <div className="summary-card">
            <div className="summary-label">上漲產業</div>
            <div className="summary-val">{risingCount} <span style={{ fontSize: 13, color: 'var(--text3)' }}>/ {SECTORS.length}</span></div>
            <div className="summary-sub"><span className="badge-up">▲ 漲</span></div>
          </div>
          <div className="summary-card">
            <div className="summary-label">下跌產業</div>
            <div className="summary-val">{fallingCount} <span style={{ fontSize: 13, color: 'var(--text3)' }}>/ {SECTORS.length}</span></div>
            <div className="summary-sub"><span className="badge-down">▼ 跌</span></div>
          </div>
          <div className="summary-card">
            <div className="summary-label">加權平均漲跌</div>
            <div className="summary-val" style={{ color: Number(avgChg) >= 0 ? 'var(--up)' : 'var(--down)' }}>
              {Number(avgChg) > 0 ? '+' : ''}{avgChg}%
            </div>
            <div className="summary-sub">18 產業平均</div>
          </div>
          <div className="summary-card">
            <div className="summary-label">最強產業</div>
            <div className="summary-val" style={{ fontSize: 18, color: 'var(--up)' }}>AI伺服器</div>
            <div className="summary-sub" style={{ color: 'var(--up)' }}>+4.78%</div>
          </div>
        </div>
      </div>

      {/* TOOLTIP */}
      {tooltip && (
        <div className="tooltip" style={{ left: tooltip.x, top: tooltip.y }}>
          <div className="tooltip-name">{tooltip.cell.name}</div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'rgba(255,255,255,0.4)', marginBottom: 8 }}>
            {tooltip.cell.nameEn}
          </div>
          <div className="tooltip-row">
            <span>漲跌幅</span>
            <span className={tooltip.cell.chg >= 0 ? 'tooltip-chg-up' : 'tooltip-chg-down'}>
              {tooltip.cell.chg > 0 ? '+' : ''}{tooltip.cell.chg.toFixed(2)}%
            </span>
          </div>
          <div className="tooltip-row">
            <span>市值</span>
            <span className="tooltip-val">NT${tooltip.cell.mktCap}T</span>
          </div>
          <div className="tooltip-row">
            <span>成交量</span>
            <span className="tooltip-val">{tooltip.cell.vol} 張</span>
          </div>
          <div style={{ marginTop: 8, fontFamily: 'var(--mono)', fontSize: 9, color: 'rgba(255,255,255,0.3)' }}>
            {tooltip.cell.tickers.join(' · ')}
          </div>
        </div>
      )}
    </div>
  );
}

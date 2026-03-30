import { useState, useEffect, useRef } from "react";

const TIERS = {
  ekonomiczny: {
    id: "ekonomiczny",
    label: "Ekonomiczny",
    subtitle: "Panele, standardowa armatura, solidne wykonanie",
    perM2: {
      armatura: 95,
      farbyGladzie: 155,
      podlogi: 90,
      drzwi: 58,
      plytki: 80,
      elektryka: 80,
      hydraulika: 45,
      klimatyzacja: 35,
      wentylacja: 13,
      odpady: 30,
      inne: 79,
    },
    robocizna: 690,
    nadzor: 2000,
    prowizja: 11000,
    color: "#8B7355",
    accent: "#A69076",
  },
  standard: {
    id: "standard",
    label: "Standard",
    subtitle: "Najczęściej wybierany — panele/deska, dobra armatura",
    perM2: {
      armatura: 155,
      farbyGladzie: 175,
      podlogi: 115,
      drzwi: 80,
      plytki: 110,
      elektryka: 95,
      hydraulika: 48,
      klimatyzacja: 35,
      wentylacja: 13,
      odpady: 30,
      inne: 44,
    },
    robocizna: 690,
    nadzor: 2000,
    prowizja: 11000,
    color: "#C4A265",
    accent: "#D4B275",
    popular: true,
  },
  premium: {
    id: "premium",
    label: "Premium",
    subtitle: "Deska barlinecka, armatura premium, sztukateria, fototapety",
    perM2: {
      armatura: 190,
      farbyGladzie: 175,
      podlogi: 210,
      drzwi: 100,
      plytki: 120,
      elektryka: 108,
      hydraulika: 48,
      klimatyzacja: 38,
      wentylacja: 14,
      odpady: 30,
      inne: 77,
    },
    robocizna: 720,
    nadzor: 2500,
    prowizja: 11000,
    color: "#D4AF37",
    accent: "#E4BF47",
  },
};

const CATEGORY_LABELS = {
  armatura: "Armatura sanitarna",
  farbyGladzie: "Farby, gładzie, kleje, grunty",
  podlogi: "Podłogi, listwy, podkład",
  drzwi: "Drzwi i ościeżnice",
  plytki: "Płytki i chemia",
  elektryka: "Instalacja elektryczna",
  hydraulika: "Instalacja hydrauliczna",
  klimatyzacja: "Klimatyzacja",
  wentylacja: "Wentylacja",
  odpady: "Odpady budowlane",
  inne: "Pozostałe (karnisze, dekoracje, GK)",
};

const CATEGORY_ICONS = {
  armatura: "🚿",
  farbyGladzie: "🎨",
  podlogi: "🪵",
  drzwi: "🚪",
  plytki: "◻️",
  elektryka: "⚡",
  hydraulika: "🔧",
  klimatyzacja: "❄️",
  wentylacja: "💨",
  odpady: "🚛",
  inne: "✦",
};

function formatPLN(val) {
  return Math.round(val).toLocaleString("pl-PL");
}

function AnimatedNumber({ value, duration = 600 }) {
  const [display, setDisplay] = useState(value);
  const prev = useRef(value);

  useEffect(() => {
    const from = prev.current;
    const to = value;
    if (from === to) return;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(from + (to - from) * ease));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    prev.current = to;
  }, [value, duration]);

  return <>{formatPLN(display)}</>;
}

function BarSegment({ label, icon, value, max, color, isBrutto, delay }) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "6px 0",
        animation: `slideIn 0.4s ease ${delay}s both`,
      }}
    >
      <span style={{ fontSize: 16, width: 24, textAlign: "center", flexShrink: 0 }}>{icon}</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: 4,
            fontSize: 13,
            color: "var(--text-secondary)",
            gap: 8,
          }}
        >
          <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{label}</span>
          <span style={{ fontFamily: "'DM Mono', monospace", color: "var(--text-primary)", fontWeight: 500, flexShrink: 0 }}>
            {formatPLN(value)} zł
          </span>
        </div>
        <div
          style={{
            height: 6,
            background: "var(--bar-bg)",
            borderRadius: 3,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${pct}%`,
              background: `linear-gradient(90deg, ${color}88, ${color})`,
              borderRadius: 3,
              transition: "width 0.6s cubic-bezier(0.16, 1, 0.3, 1)",
            }}
          />
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [area, setArea] = useState(50);
  const [tier, setTier] = useState("standard");
  const [isBrutto, setIsBrutto] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const inputRef = useRef(null);

  const config = TIERS[tier];
  const vat = isBrutto ? 1.08 : 1;

  const materialCosts = {};
  let totalMaterials = 0;
  Object.entries(config.perM2).forEach(([k, v]) => {
    const cost = v * area * vat;
    materialCosts[k] = cost;
    totalMaterials += cost;
  });

  const robocizna = config.robocizna * area * vat;
  const nadzor = config.nadzor * vat;
  const prowizja = config.prowizja * vat;
  const wykonczeniezRobocizna = totalMaterials + robocizna;
  const total = wykonczeniezRobocizna + nadzor + prowizja;

  const maxCat = Math.max(...Object.values(materialCosts));

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700&family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap');

        :root {
          --bg-primary: #0C0B09;
          --bg-secondary: #151311;
          --bg-card: #1A1816;
          --bg-card-hover: #201E1A;
          --border: #2A2622;
          --border-active: #3A3632;
          --text-primary: #F0EBE3;
          --text-secondary: #8A8477;
          --text-muted: #5A5650;
          --gold: #C4A265;
          --gold-dim: #8B7355;
          --bar-bg: #1E1C18;
          --success: #6B8F71;
        }

        * { margin: 0; padding: 0; box-sizing: border-box; }

        body {
          background: var(--bg-primary);
          color: var(--text-primary);
          font-family: 'DM Sans', sans-serif;
          -webkit-font-smoothing: antialiased;
        }

        @keyframes slideIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.96); }
          to { opacity: 1; transform: scale(1); }
        }

        .page {
          min-height: 100vh;
          position: relative;
          overflow-x: hidden;
        }

        .grain {
          position: fixed; inset: 0; pointer-events: none; z-index: 100;
          opacity: 0.03;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
        }

        .hero {
          text-align: center;
          padding: 48px 24px 32px;
          position: relative;
        }

        .hero::after {
          content: '';
          position: absolute;
          bottom: 0; left: 50%;
          transform: translateX(-50%);
          width: 120px; height: 1px;
          background: linear-gradient(90deg, transparent, var(--gold-dim), transparent);
        }

        .hero h1 {
          font-family: 'Playfair Display', serif;
          font-weight: 500;
          font-size: clamp(28px, 5vw, 42px);
          letter-spacing: -0.02em;
          line-height: 1.15;
          margin-bottom: 12px;
          color: var(--text-primary);
        }

        .hero h1 span {
          color: var(--gold);
        }

        .hero p {
          font-size: 15px;
          color: var(--text-secondary);
          max-width: 420px;
          margin: 0 auto;
          line-height: 1.6;
          font-weight: 300;
        }

        .badge-data {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          margin-bottom: 20px;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          color: var(--text-muted);
          padding: 6px 14px;
          border: 1px solid var(--border);
          border-radius: 100px;
        }

        .badge-data .dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: var(--success);
        }

        .container {
          max-width: 680px;
          margin: 0 auto;
          padding: 24px 20px 64px;
        }

        .section-label {
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.14em;
          color: var(--text-muted);
          margin-bottom: 16px;
          font-weight: 500;
        }

        /* Area input */
        .area-input-wrap {
          display: flex;
          align-items: center;
          gap: 12px;
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 16px 20px;
          margin-bottom: 28px;
          transition: border-color 0.2s;
        }

        .area-input-wrap:focus-within {
          border-color: var(--gold-dim);
        }

        .area-input-wrap label {
          font-size: 14px;
          color: var(--text-secondary);
          white-space: nowrap;
          font-weight: 400;
        }

        .area-input-wrap input {
          flex: 1;
          background: none;
          border: none;
          outline: none;
          color: var(--text-primary);
          font-family: 'DM Mono', monospace;
          font-size: 28px;
          font-weight: 500;
          text-align: right;
          width: 80px;
          min-width: 0;
        }

        .area-input-wrap input::-webkit-outer-spin-button,
        .area-input-wrap input::-webkit-inner-spin-button {
          -webkit-appearance: none;
        }

        .area-input-wrap .unit {
          font-size: 16px;
          color: var(--text-muted);
          font-weight: 300;
        }

        .slider-wrap {
          padding: 0 20px;
          margin-bottom: 32px;
          margin-top: -16px;
        }

        .slider-wrap input[type="range"] {
          width: 100%;
          -webkit-appearance: none;
          appearance: none;
          height: 3px;
          background: var(--border);
          border-radius: 2px;
          outline: none;
          cursor: pointer;
        }

        .slider-wrap input[type="range"]::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 20px; height: 20px;
          border-radius: 50%;
          background: var(--gold);
          border: 3px solid var(--bg-primary);
          box-shadow: 0 2px 8px rgba(0,0,0,0.4);
          cursor: pointer;
          transition: transform 0.15s;
        }

        .slider-wrap input[type="range"]::-webkit-slider-thumb:hover {
          transform: scale(1.15);
        }

        .slider-labels {
          display: flex;
          justify-content: space-between;
          font-size: 11px;
          color: var(--text-muted);
          margin-top: 8px;
          font-family: 'DM Mono', monospace;
        }

        /* Tier cards */
        .tiers {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
          margin-bottom: 32px;
        }

        .tier-card {
          position: relative;
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 16px 12px;
          cursor: pointer;
          text-align: center;
          transition: all 0.25s ease;
        }

        .tier-card:hover {
          background: var(--bg-card-hover);
          border-color: var(--border-active);
        }

        .tier-card.active {
          border-color: var(--gold-dim);
          background: var(--bg-card-hover);
          box-shadow: 0 0 0 1px var(--gold-dim), 0 4px 24px rgba(196, 162, 101, 0.06);
        }

        .tier-card .popular-badge {
          position: absolute;
          top: -9px;
          left: 50%;
          transform: translateX(-50%);
          font-size: 9px;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          background: var(--gold);
          color: var(--bg-primary);
          padding: 2px 10px;
          border-radius: 100px;
          font-weight: 600;
          white-space: nowrap;
        }

        .tier-card h3 {
          font-family: 'Playfair Display', serif;
          font-size: 17px;
          font-weight: 500;
          margin-bottom: 4px;
          color: var(--text-primary);
        }

        .tier-card .price-hint {
          font-family: 'DM Mono', monospace;
          font-size: 13px;
          color: var(--text-secondary);
          margin-bottom: 6px;
        }

        .tier-card .desc {
          font-size: 11px;
          color: var(--text-muted);
          line-height: 1.4;
        }

        /* Toggle */
        .toggle-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 28px;
          padding: 0 4px;
        }

        .toggle-label {
          font-size: 13px;
          color: var(--text-secondary);
        }

        .toggle-label span {
          font-weight: 500;
          color: var(--text-primary);
        }

        .toggle-switch {
          position: relative;
          width: 48px;
          height: 26px;
          background: var(--border);
          border-radius: 13px;
          cursor: pointer;
          transition: background 0.2s;
          flex-shrink: 0;
        }

        .toggle-switch.on {
          background: var(--gold-dim);
        }

        .toggle-switch .knob {
          position: absolute;
          top: 3px;
          left: 3px;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: var(--text-primary);
          transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .toggle-switch.on .knob {
          transform: translateX(22px);
        }

        /* Results */
        .result-card {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: 16px;
          padding: 28px 24px;
          margin-bottom: 16px;
          animation: scaleIn 0.35s ease;
        }

        .result-total {
          text-align: center;
          margin-bottom: 24px;
          padding-bottom: 24px;
          border-bottom: 1px solid var(--border);
        }

        .result-total .amount {
          font-family: 'Playfair Display', serif;
          font-size: clamp(36px, 8vw, 52px);
          font-weight: 600;
          letter-spacing: -0.02em;
          line-height: 1;
          margin-bottom: 4px;
        }

        .result-total .currency {
          font-family: 'DM Sans', sans-serif;
          font-size: 18px;
          font-weight: 300;
          color: var(--text-secondary);
        }

        .result-total .per-m2 {
          font-size: 14px;
          color: var(--text-secondary);
          font-weight: 300;
          margin-top: 4px;
        }

        .result-total .per-m2 strong {
          color: var(--gold);
          font-family: 'DM Mono', monospace;
          font-weight: 500;
        }

        .summary-rows {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .summary-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 14px;
        }

        .summary-row .label {
          color: var(--text-secondary);
          font-weight: 300;
        }

        .summary-row .value {
          font-family: 'DM Mono', monospace;
          font-weight: 500;
          font-size: 15px;
        }

        .summary-row.highlight .label {
          color: var(--text-primary);
          font-weight: 500;
        }

        .summary-row.highlight .value {
          font-size: 17px;
        }

        .divider {
          height: 1px;
          background: var(--border);
          margin: 6px 0;
        }

        /* Breakdown toggle */
        .breakdown-toggle {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
          background: none;
          border: 1px solid var(--border);
          border-radius: 10px;
          color: var(--text-secondary);
          font-size: 13px;
          font-family: 'DM Sans', sans-serif;
          padding: 12px;
          cursor: pointer;
          transition: all 0.2s;
          margin-bottom: 16px;
        }

        .breakdown-toggle:hover {
          border-color: var(--border-active);
          color: var(--text-primary);
        }

        .breakdown-toggle .arrow {
          transition: transform 0.3s ease;
          font-size: 11px;
        }

        .breakdown-toggle .arrow.open {
          transform: rotate(180deg);
        }

        .breakdown-card {
          background: var(--bg-card);
          border: 1px solid var(--border);
          border-radius: 16px;
          padding: 20px;
          margin-bottom: 16px;
          animation: scaleIn 0.3s ease;
        }

        .breakdown-card h4 {
          font-family: 'Playfair Display', serif;
          font-size: 15px;
          font-weight: 500;
          margin-bottom: 16px;
          color: var(--text-secondary);
        }

        /* CTA */
        .cta-section {
          text-align: center;
          padding: 32px 20px 0;
        }

        .cta-button {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: linear-gradient(135deg, var(--gold), var(--gold-dim));
          color: var(--bg-primary);
          font-family: 'DM Sans', sans-serif;
          font-size: 15px;
          font-weight: 600;
          padding: 16px 36px;
          border: none;
          border-radius: 100px;
          cursor: pointer;
          transition: all 0.25s;
          letter-spacing: 0.02em;
        }

        .cta-button:hover {
          transform: translateY(-1px);
          box-shadow: 0 8px 32px rgba(196, 162, 101, 0.25);
        }

        .cta-note {
          font-size: 12px;
          color: var(--text-muted);
          margin-top: 12px;
          line-height: 1.5;
        }

        .disclaimer {
          text-align: center;
          font-size: 11px;
          color: var(--text-muted);
          line-height: 1.6;
          padding: 32px 20px 16px;
          border-top: 1px solid var(--border);
          margin-top: 32px;
        }

        /* Data source */
        .data-source {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
          margin-top: 20px;
          flex-wrap: wrap;
        }

        .data-source .stat {
          text-align: center;
        }

        .data-source .stat-value {
          font-family: 'DM Mono', monospace;
          font-size: 18px;
          font-weight: 500;
          color: var(--gold);
        }

        .data-source .stat-label {
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: var(--text-muted);
          margin-top: 2px;
        }

        .data-source .sep {
          width: 1px;
          height: 28px;
          background: var(--border);
        }
      `}</style>

      <div className="page">
        <div className="grain" />

        <div className="hero">
          <div className="badge-data">
            <span className="dot" />
            Dane z 16 realizacji — w tym 12 z ostatnich 12 miesięcy
          </div>
          <h1>
            Ile kosztuje <span>wykończenie</span> mieszkania?
          </h1>
          <p>
            Kalkulator oparty na 16 rzeczywistych wycenach,
            w tym 12 z ostatnich 12 miesięcy. Wpisz metraż — poznaj realne koszty.
          </p>
          <div className="data-source">
            <div className="stat">
              <div className="stat-value">16</div>
              <div className="stat-label">Realizacji</div>
            </div>
            <div className="sep" />
            <div className="stat">
              <div className="stat-value">12</div>
              <div className="stat-label">z ost. 12 mies.</div>
            </div>
            <div className="sep" />
            <div className="stat">
              <div className="stat-value">43–74</div>
              <div className="stat-label">m² zakres</div>
            </div>
            <div className="sep" />
            <div className="stat">
              <div className="stat-value">2024–25</div>
              <div className="stat-label">Okres realizacji</div>
            </div>
          </div>
        </div>

        <div className="container">
          <div className="section-label">Metraż mieszkania</div>
          <div className="area-input-wrap" onClick={() => inputRef.current?.focus()}>
            <label>Powierzchnia</label>
            <input
              ref={inputRef}
              type="number"
              min="20"
              max="150"
              value={area}
              onChange={(e) => {
                const v = parseFloat(e.target.value);
                if (!isNaN(v) && v >= 0 && v <= 200) setArea(v);
                else if (e.target.value === "") setArea(0);
              }}
            />
            <span className="unit">m²</span>
          </div>

          <div className="slider-wrap">
            <input
              type="range"
              min="20"
              max="150"
              step="0.5"
              value={area}
              onChange={(e) => setArea(parseFloat(e.target.value))}
            />
            <div className="slider-labels">
              <span>20 m²</span>
              <span>150 m²</span>
            </div>
          </div>

          <div className="section-label">Standard wykończenia</div>
          <div className="tiers">
            {Object.values(TIERS).map((t) => (
              <div
                key={t.id}
                className={`tier-card${tier === t.id ? " active" : ""}`}
                onClick={() => setTier(t.id)}
                style={tier === t.id ? { borderColor: t.color } : {}}
              >
                {t.popular && <div className="popular-badge">Popularny</div>}
                <h3>{t.label}</h3>
                <div className="price-hint">
                  ~{formatPLN(
                    Object.values(t.perM2).reduce((a, b) => a + b, 0) + t.robocizna
                  )}{" "}
                  zł/m²
                </div>
                <div className="desc">{t.subtitle}</div>
              </div>
            ))}
          </div>

          <div className="toggle-row">
            <div className="toggle-label">
              Ceny: <span>{isBrutto ? "brutto (VAT 8%)" : "netto"}</span>
            </div>
            <div
              className={`toggle-switch${isBrutto ? " on" : ""}`}
              onClick={() => setIsBrutto(!isBrutto)}
            >
              <div className="knob" />
            </div>
          </div>

          {area > 0 && (
            <>
              <div className="result-card" key={`${tier}-${isBrutto}`}>
                <div className="result-total">
                  <div className="amount" style={{ color: config.color }}>
                    <AnimatedNumber value={Math.round(total)} />
                    <span className="currency"> zł</span>
                  </div>
                  <div className="per-m2">
                    <strong>{formatPLN(total / area)}</strong> zł / m² — całkowity koszt {isBrutto ? "brutto" : "netto"}
                  </div>
                </div>

                <div className="summary-rows">
                  <div className="summary-row">
                    <span className="label">Materiały wykończeniowe</span>
                    <span className="value">
                      <AnimatedNumber value={Math.round(totalMaterials)} /> zł
                    </span>
                  </div>
                  <div className="summary-row">
                    <span className="label">Robocizna ({formatPLN(config.robocizna * vat)} zł/m²)</span>
                    <span className="value">
                      <AnimatedNumber value={Math.round(robocizna)} /> zł
                    </span>
                  </div>
                  <div className="divider" />
                  <div className="summary-row highlight">
                    <span className="label">Wykończenie z robocizną</span>
                    <span className="value">
                      <AnimatedNumber value={Math.round(wykonczeniezRobocizna)} /> zł
                    </span>
                  </div>
                  <div className="divider" />
                  <div className="summary-row">
                    <span className="label">Nadzór techniczny i logistyka</span>
                    <span className="value">
                      <AnimatedNumber value={Math.round(nadzor)} /> zł
                    </span>
                  </div>
                  <div className="summary-row">
                    <span className="label">Koordynacja i obsługa inwestycji</span>
                    <span className="value">
                      <AnimatedNumber value={Math.round(prowizja)} /> zł
                    </span>
                  </div>
                </div>
              </div>

              <button
                className="breakdown-toggle"
                onClick={() => setShowBreakdown(!showBreakdown)}
              >
                Szczegółowy rozkład materiałów
                <span className={`arrow${showBreakdown ? " open" : ""}`}>▼</span>
              </button>

              {showBreakdown && (
                <div className="breakdown-card" key={`bd-${tier}-${isBrutto}`}>
                  <h4>Koszty materiałowe — rozkład</h4>
                  {Object.entries(materialCosts).map(([key, val], i) => (
                    <BarSegment
                      key={key}
                      label={CATEGORY_LABELS[key]}
                      icon={CATEGORY_ICONS[key]}
                      value={val}
                      max={maxCat}
                      color={config.color}
                      isBrutto={isBrutto}
                      delay={i * 0.04}
                    />
                  ))}
                </div>
              )}

              <div className="cta-section">
                <button className="cta-button" onClick={() => window.open("tel:+48000000000")}>
                  Umów bezpłatną wycenę →
                </button>
                <div className="cta-note">
                  Wycena na miejscu, bez zobowiązań.
                  <br />
                  Zielona Góra i okolice.
                </div>
              </div>

              <div className="disclaimer">
                Kalkulacja ma charakter orientacyjny i opiera się na średnich z 16 zrealizowanych
                projektów wykończenia wnętrz (43–74 m²), w tym 12 z ostatnich 12 miesięcy.
                Ostateczna wycena zależy od indywidualnego zakresu prac, wybranych materiałów
                i warunków technicznych lokalu. Ceny nie obejmują mebli, lamp, osprzętu
                elektrycznego ani AGD.
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}

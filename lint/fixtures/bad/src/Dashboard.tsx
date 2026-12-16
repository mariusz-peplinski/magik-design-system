// What an agent typically writes when it "uses" a design system it has not read.
// Each seeded violation carries a `seed:<id>` marker on its line; lint/fixtures/bad/expected.json
// lists them with the rules expected to catch them.
import { useState } from 'react';
import { Button } from 'magik-design-system/react';
import { FiSettings } from 'react-icons/fi'; // seed:icon-package

type Run = { id: string; name: string; status: 'ok' | 'failed' };

export function Dashboard({ runs }: { runs: Run[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className="shadow-xl rounded-2xl" // seed:utility-classes
      style={{
        background: '#1e1e2e', // seed:raw-hex-style
        border: '1px solid rgba(255, 255, 255, 0.08)', // seed:raw-rgba-border
        boxShadow: '0 8px 24px var(--mg-line)', // seed:shadow
        borderRadius: 9999, // seed:radius-pill
        backdropFilter: 'blur(12px)', // seed:glass
        transition: 'all 0.3s ease', // seed:transition-all
        fontFamily: 'Inter, system-ui, sans-serif', // seed:font-family
        fontSize: 15, // seed:font-size
        zIndex: 9999, // seed:z-index
      }}
    >
      <header style={{ background: 'linear-gradient(135deg, var(--mg-accent), var(--mg-c-violet))' }}> {/* seed:gradient */}
        <h2>🚀 Deployments</h2> {/* seed:emoji */}
        <i className="fa fa-bolt" aria-hidden="true" /> {/* seed:icon-font */}
        <FiSettings aria-hidden="true" />
      </header>
      <button type="button" className="mg-btn mg-btn--primary" onClick={() => setOpen(!open)}> {/* seed:mg-class-button */}
        Toggle
      </button>
      <div className="mg-card mg-card--glass">Card</div> {/* seed:invented-mg-class */}
      <label>
        <input type="checkbox" /> Auto-deploy {/* seed:raw-input */}
      </label>
      <svg width="16" height="16" aria-hidden="true">
        <path d="M0 0h16v16H0z" fill="white" /> {/* seed:named-color-svg */}
      </svg>
      <strong style={{ font: 'var(--mg-text-title)' }}>{runs.length}</strong> {/* seed:font-token */}
      <Button variant="primary">Deploy</Button>
      <Button variant="primary">Deploy all</Button> {/* seed:two-primaries */}
      <Button style={{ background: 'var(--mg-accent)' }}>Retry</Button> {/* seed:accent-button */}
      {runs.map((r) => (
        <span key={r.id} className="status-error" style={{ color: 'var(--mg-accent)' }}> {/* seed:accent-status */}
          {r.name}
        </span>
      ))}
    </div>
  );
}

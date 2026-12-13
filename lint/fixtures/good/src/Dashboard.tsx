// The same screen written the Magik way: components, tokens, one primary action, glyphs from the font.
import { useState } from 'react';
import { Button, Checkbox, Status } from 'magik-design-system/react';

type Run = { id: string; name: string; status: 'ok' | 'failed' };

export function Dashboard({ runs }: { runs: Run[] }) {
  const [auto, setAuto] = useState(false);
  return (
    <div className="deploys">
      <header className="deploys__head">
        <h2>Deployments</h2>
        <span aria-hidden="true">^</span>
      </header>
      <Checkbox checked={auto} onChange={() => setAuto(!auto)}>
        Auto-deploy
      </Checkbox>
      <svg width="16" height="16" aria-hidden="true">
        <path d="M0 0h16v16H0z" fill="currentColor" />
      </svg>
      <div className="deploys__actions">
        <Button variant="primary">Deploy</Button>
        <Button variant="secondary">Deploy all</Button>
      </div>
      <ul className="deploys__runs" style={{ borderTop: 'var(--mg-line-w) solid var(--mg-line)' }}>
        {runs.map((r) => (
          <li key={r.id} style={{ color: r.status === 'failed' ? 'var(--mg-danger)' : 'var(--mg-ink)' }}>
            <Status tone={r.status === 'failed' ? 'error' : 'done'}>{r.name}</Status> ✓ →
          </li>
        ))}
      </ul>
    </div>
  );
}

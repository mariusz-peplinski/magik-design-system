import { errs, ruleTester, tsx } from './helpers.mjs';
import rule from '../rules/no-accent-misuse.mjs';

ruleTester.run('magik/no-accent-misuse', rule, {
  valid: [
    // the accent for "look here": focus, selection, current item, the ^ mark
    tsx('const a = <span style={{ color: "var(--mg-accent)" }} aria-hidden>^</span>;'),
    tsx('const a = <li style={{ borderLeftColor: "var(--mg-accent)" }} aria-current="page">Runs</li>;'),
    tsx('const a = <div style={{ outlineColor: "var(--mg-focus)" }} />;'),
    // status in status tokens
    tsx('const a = <span className="status-error" style={{ color: "var(--mg-danger)" }}>Failed</span>;'),
    tsx('const statusColors = { error: "var(--mg-danger)", ok: "var(--mg-ok)" };'),
    // button in ink
    tsx('const a = <button style={{ background: "var(--mg-ink)", color: "var(--mg-bg)" }}>Go</button>;'),
    // text on accent is fine
    tsx('const a = <button style={{ color: "var(--mg-on-accent)" }}>Go</button>;'),
  ],
  invalid: [
    tsx('const a = <Button style={{ background: "var(--mg-accent)" }}>Go</Button>;', { errors: errs('buttonFill') }),
    tsx('const a = <button style={{ backgroundColor: "var(--mg-accent-600)" }}>Go</button>;', { errors: errs('buttonFill') }),
    tsx('const a = <a className="btn" style={{ background: "var(--mg-accent-soft)" }}>Go</a>;', { errors: errs('buttonFill') }),
    tsx('const primaryButtonStyle = { background: "var(--mg-accent)" };', { errors: errs('buttonFill') }),
    tsx('const CTA = styled.button`\n  background: var(--mg-accent);\n`;', { errors: errs('buttonFill') }),
    tsx('const css = `.btn-primary { background-color: var(--mg-accent); }`;', { errors: errs('buttonFill') }),
    // accent as a status
    tsx('const a = <span className="status-error" style={{ color: "var(--mg-accent)" }}>Failed</span>;', { errors: errs('status') }),
    tsx('const a = <Status style={{ color: "var(--mg-accent)" }}>Late</Status>;', { errors: errs('status') }),
    tsx('const css = `.toast--success { border-color: var(--mg-accent); }`;', { errors: errs('status') }),
    tsx('const statusColors = { error: "var(--mg-accent)" };', { errors: [{ messageId: 'statusMap', data: { key: 'error', token: 'var(--mg-danger)' } }] }),
    tsx('const tones = { success: "var(--mg-accent-400)", warning: "var(--mg-accent)" };', {
      errors: [{ messageId: 'statusMap', data: { key: 'success', token: 'var(--mg-ok)' } }, { messageId: 'statusMap', data: { key: 'warning', token: 'var(--mg-warn)' } }],
    }),
  ],
});

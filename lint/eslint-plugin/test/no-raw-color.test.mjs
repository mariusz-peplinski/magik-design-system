import { errs, ruleTester, tsx } from './helpers.mjs';
import rule from '../rules/no-raw-color.mjs';

ruleTester.run('magik/no-raw-color', rule, {
  valid: [
    tsx('const a = <div style={{ color: "var(--mg-ink)", background: "var(--mg-panel)" }} />;'),
    tsx('const a = <div style={{ borderColor: "currentColor", outlineColor: "transparent", color: "inherit" }} />;'),
    tsx('const a = <div style={{ border: "var(--mg-line-w) solid var(--mg-line)" }} />;'),
    tsx('const a = <svg><path fill="currentColor" stroke="none" /></svg>;'),
    tsx('const a = <svg><path fill="url(#g)" /></svg>;'),
    // hrefs and ids that look like hex
    tsx('const a = <a href="#add">Add</a>;'),
    tsx('const a = <a href="#bed">Bed</a>;'),
    tsx('const a = <section id="fab" />;'),
    tsx('const a = <a href="#facade">Facade</a>;'),
    tsx('document.querySelector("#abcdef");'),
    tsx('const a = <Link to="#bead12">x</Link>;'),
    // a palette name passed to a component prop is not a CSS colour
    tsx('const a = <Tag color="red">Late</Tag>;'),
    // words in prose
    tsx('const a = <p>The red team won.</p>;'),
    tsx('const msg = "Pick a colour you like";'),
    // non-colour style values
    tsx('const s: React.CSSProperties = { width: 200, display: "grid" };'),
    tsx('const a = <div style={{ color: "var(--mg-ink)" }} />;'),
    tsx('el.style.color = "var(--mg-mute)";'),
    tsx('el.style.setProperty("color", "var(--mg-danger)");'),
    // a colour mixed only from tokens
    tsx('const a = <div style={{ background: "color-mix(in oklab, var(--mg-ink) 8%, var(--mg-bg))" }} />;'),
  ],
  invalid: [
    // JSX style objects
    tsx('const a = <div style={{ color: "#fff" }} />;', { errors: errs('raw') }),
    tsx('const a = <div style={{ backgroundColor: "rgb(10, 20, 30)" }} />;', { errors: errs('raw') }),
    tsx('const a = <div style={{ color: "hsl(200 50% 50%)" }} />;', { errors: errs('raw') }),
    tsx('const a = <div style={{ color: "oklch(70% 0.1 200)" }} />;', { errors: errs('raw') }),
    tsx('const a = <div style={{ color: "tomato" }} />;', { errors: errs('raw') }),
    tsx('const a = <div style={{ border: "1px solid #ddd" }} />;', { errors: errs('raw') }),
    // the hint names the token whose value it is
    tsx('const a = <div style={{ background: "#0f1012" }} />;', {
      errors: [{ messageId: 'raw', data: { value: '#0f1012', where: "style 'background'", hint: 'It is the value of --mg-bg (dark-cool), --mg-frame (dark-cool): if that role is what you mean, write var(--mg-bg), which also follows the theme. ' } }],
    }),
    // ternaries, logical, concatenation, template literals
    tsx('const a = (on: boolean) => <div style={{ color: on ? "white" : "var(--mg-ink)" }} />;', { errors: errs('raw') }),
    tsx('const a = (on: boolean) => <div style={{ color: on && "#123" }} />;', { errors: errs('raw') }),
    tsx('const a = <div style={{ border: "1px solid " + "#abcdef" }} />;', { errors: errs('raw') }),
    tsx('const w = 1; const a = <div style={{ border: `${w}px solid #abcdef` }} />;', { errors: errs('raw') }),
    // a raw fallback inside var()
    tsx('const a = <div style={{ color: "var(--mg-ink, #fff)" }} />;', { errors: errs('rawFallback') }),
    // colours of your own: laundering a raw colour through a custom property
    tsx('const a = <div style={{ "--brand": "#ff6600" } as React.CSSProperties} />;', { errors: errs('raw') }),
    tsx('const a = <div style={{ color: "var(--brand)" }} />;', { errors: errs('foreignVar') }),
    // typed and named style objects, el.style, setProperty, Object.assign
    tsx('const card: React.CSSProperties = { background: "#222" };', { errors: errs('raw') }),
    tsx('const cardStyle = { color: "red" };', { errors: errs('raw') }),
    tsx('const s = { color: "navy" } as CSSProperties;', { errors: errs('raw') }),
    tsx('el.style.color = "#000";', { errors: errs('raw') }),
    tsx('el.style.setProperty("background-color", "rebeccapurple");', { errors: errs('raw') }),
    tsx('Object.assign(el.style, { color: "#333" });', { errors: errs('raw') }),
    // palettes: hex and functions (named words are left alone there)
    tsx('const colors = { brand: "#ff6600", muted: "gray" };', { errors: errs('raw') }),
    tsx('const theme = { primary: "rgba(0,0,0,.5)" };', { errors: errs('raw') }),
    // CSS text: style strings, CSS-in-JS templates, <style> children
    tsx('const a = <div style="color: red; background: #fff" />;', { errors: errs('raw', 2) }),
    tsx('const Box = styled.div`\n  color: #333;\n  border: 1px solid black;\n`;', { errors: errs('raw', 2) }),
    tsx('const a = <style>{`.x { color: #f00 }`}</style>;', { errors: errs('raw') }),
    tsx('el.style.cssText = "color: #fff";', { errors: errs('raw') }),
    // SVG presentation attributes on host elements
    tsx('const a = <svg><path fill="red" /></svg>;', { errors: errs('raw') }),
    tsx('const a = <svg><path stroke="#000" /></svg>;', { errors: errs('raw') }),
    tsx('const a = <svg><stop stopColor="rgb(0,0,0)" /></svg>;', { errors: errs('raw') }),
    tsx('const a = <svg><path fill={"#0f0"} /></svg>;', { errors: errs('raw') }),
    // hiding places: a const, a component prop, a styled interpolation, a const object
    tsx('const BRAND = "#ff0066"; const a = <div style={{ color: BRAND }} />;', { errors: errs('raw') }),
    tsx('const c = "red"; const a = <div style={{ color: c }} />;', { errors: errs('raw') }),
    tsx('const PALETTE = { warm: "tan" }; const a = <div style={{ color: PALETTE.warm }} />;', { errors: errs('raw') }),
    tsx('const a = <Chart color="#ff0066" />;', { errors: errs('raw') }),
    tsx('const a = <Chart series={[{ stroke: "rgb(255 0 102)" }]} />;', { errors: errs('raw') }),
    tsx('const B = styled.div`\n  color: ${(p) => (p.on ? "white" : "black")};\n`;', { errors: errs('raw', 2) }),
    tsx('const on = true; const css = `border-color: ${on ? "#123456" : "var(--mg-line)"}`;', { errors: errs('raw') }),
  ],
});

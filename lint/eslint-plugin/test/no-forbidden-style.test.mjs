import { errs, ruleTester, tsx } from './helpers.mjs';
import rule from '../rules/no-forbidden-style.mjs';

ruleTester.run('magik/no-forbidden-style', rule, {
  valid: [
    tsx('const a = <div style={{ boxShadow: "none", borderRadius: "var(--mg-radius-panel)" }} />;'),
    tsx('const a = <div style={{ borderRadius: 0, zIndex: 2, fontSize: "var(--mg-text-ui)" }} />;'),
    tsx('const a = <div style={{ transition: "background-color var(--mg-dur-base) var(--mg-ease), border-color var(--mg-dur-fast) var(--mg-ease)" }} />;'),
    tsx('const a = <div style={{ transition: "none" }} />;'),
    tsx('const a = <div style={{ transitionProperty: "opacity, transform" }} />;'),
    tsx('const a = <div style={{ fontFamily: "var(--mg-font-mono)" }} />;'),
    tsx('const a = <div style={{ fontFamily: "inherit", fontSize: "1em" }} />;'),
    tsx('const a = <div style={{ zIndex: "var(--mg-z-menu)" }} />;'),
    tsx('const a = <div style={{ fontWeight: "var(--mg-weight-semibold)", lineHeight: "var(--mg-leading-ui)" }} />;'),
    tsx('const a = <div style={{ fontWeight: "normal", lineHeight: 1 }} />;'),
    tsx('const a = <div style={{ fontSize: "var(--mg-ascii-size)" }} />;'),
    // a type-scale step as one value
    tsx('const a = <div style={{ font: "var(--mg-type-heading)", letterSpacing: "var(--mg-tracking-heading)" }} />;'),
    tsx('const a = <div style={{ font: "var(--mg-type-readout)", letterSpacing: "var(--mg-tracking-title)", fontVariantNumeric: "tabular-nums" }} />;'),
    tsx('const a = <div style={{ font: "inherit" }} />;'),
    tsx('const a = <div style={{ font: "var(--app-font)" }} />;'),
    tsx('const a = <div style={{ font: "var(--mg-weight-regular) var(--mg-text-ui) / var(--mg-leading-ui) var(--mg-font-sans)" }} />;'),
    tsx('const a = <div style={{ fontSize: "calc(var(--mg-text-ui) + var(--mg-space-1))" }} />;'),
    tsx('const a = <div style={{ fontSize: "var(--app-size)" }} />;'),
    tsx('const a = <div style={{ filter: "grayscale(1)" }} />;'),
    tsx('const a = <div style={{ width: "linear" }} />;'),
    // linear and steps() are fine for progress and frames
    tsx('const a = <div style={{ transition: "width var(--mg-dur-base) linear" }} />;'),
    // Adjustable tokens inside their ranges
    tsx('const a = <div style={{ "--mg-row": "40px", "--mg-control-md": "30px", "--mg-rail": "240px" } as React.CSSProperties} />;'),
    tsx('const a = <div style={{ "--mg-measure": "var(--mg-measure-reading)" } as React.CSSProperties} />;'),
    // non-style objects and prose
    tsx('const config = { boxShadow: "0 0 4px #000" };'),
    tsx('const a = <p>Use a box-shadow: none rule here</p>;'),
    tsx('const a = <div className="rounded-sm shadow-none flex" />;'),
  ],
  invalid: [
    // shadows and glow
    tsx('const a = <div style={{ boxShadow: "0 1px 4px var(--mg-line)" }} />;', { errors: errs('shadow') }),
    tsx('const a = <div style={{ textShadow: "0 0 8px var(--mg-accent)" }} />;', { errors: errs('shadow') }),
    tsx('const a = <div style={{ filter: "drop-shadow(0 0 2px var(--mg-ink))" }} />;', { errors: errs('shadow') }),
    // gradients, blur, glass
    tsx('const a = <div style={{ background: "linear-gradient(var(--mg-bg), var(--mg-panel))" }} />;', { errors: errs('gradient') }),
    tsx('const a = <div style={{ backgroundImage: "radial-gradient(circle, var(--mg-ink), transparent)" }} />;', { errors: errs('gradient') }),
    tsx('const a = <div style={{ backdropFilter: "blur(12px)" }} />;', { errors: errs('blur') }),
    tsx('const a = <div style={{ WebkitBackdropFilter: "saturate(180%)" }} />;', { errors: errs('blur') }),
    tsx('const a = <div style={{ filter: "blur(4px)" }} />;', { errors: errs('blur') }),
    // radius
    tsx('const a = <div style={{ borderRadius: 8 }} />;', { errors: errs('radius') }),
    tsx('const a = <div style={{ borderRadius: "50%" }} />;', { errors: errs('radius') }),
    tsx('const a = <div style={{ borderRadius: "9999px" }} />;', { errors: errs('radius') }),
    tsx('const a = <div style={{ borderTopLeftRadius: "0.5rem" }} />;', { errors: errs('radius') }),
    tsx('const a = <div style={{ borderRadius: 3 }} />;', { errors: [{ messageId: 'radiusToken', data: { prop: 'border-radius', value: '3px', hint: ' var(--mg-radius-control)' } }] }),
    // transitions
    tsx('const a = <div style={{ transition: "all var(--mg-dur-base) var(--mg-ease)" }} />;', { errors: errs('transitionAll') }),
    tsx('const a = <div style={{ transition: "var(--mg-dur-base) var(--mg-ease)" }} />;', { errors: errs('transitionAll') }),
    tsx('const a = <div style={{ transition: "opacity 200ms ease" }} />;', { errors: [{ messageId: 'duration' }, { messageId: 'easing' }] }),
    tsx('const a = <div style={{ transitionTimingFunction: "cubic-bezier(.3, 1.6, .5, 1)" }} />;', { errors: errs('spring') }),
    tsx('const a = <div style={{ transitionDuration: "1s" }} />;', { errors: errs('duration') }),
    // type
    tsx('const a = <div style={{ fontFamily: "Inter, sans-serif" }} />;', { errors: errs('fontFamily') }),
    tsx('const a = <div style={{ font: "600 14px/1.4 Inter, system-ui" }} />;', { errors: errs('fontFamily') }),
    tsx('const a = <div style={{ fontSize: 14 }} />;', {
      errors: [{ messageId: 'fontSize', data: { prop: 'font-size', value: '14px', hint: '; the nearest step to 14px is ui (14px): <Text variant="ui">, or font: var(--mg-type-ui) with the letter-spacing its token names' } }],
    }),
    tsx('const a = <div style={{ fontSize: "0.875rem" }} />;', { errors: errs('fontSize') }),
    // a token of another family as a font size
    tsx('const a = <div style={{ fontSize: "var(--mg-space-6)" }} />;', {
      errors: [{ messageId: 'fontSizeFamily', data: { prop: 'font-size', value: 'var(--mg-space-6)', token: '--mg-space-6', px: ' (32px)', hint: '; the nearest step to 32px is title (36px): <Text variant="title">, or font: var(--mg-type-title) with the letter-spacing its token names; in Mono, <Text variant="readout">, or font: var(--mg-type-readout) with the letter-spacing its token names and, after it, font-variant-numeric: tabular-nums' } }],
    }),
    tsx('const a = <div style={{ fontSize: "var(--mg-row)" }} />;', { errors: errs('fontSizeFamily') }),
    // one token that is not a step is not a font
    tsx('const a = <div style={{ font: "var(--mg-text-title)" }} />;', { errors: errs('fontToken') }),
    tsx('const a = <div style={{ font: "var(--mg-font-mono)" }} />;', { errors: errs('fontToken') }),
    // weight and line height
    tsx('const a = <div style={{ fontWeight: 700 }} />;', {
      errors: [{ messageId: 'fontWeight', data: { prop: 'font-weight', value: '700', hint: '; the nearest to 700 is var(--mg-weight-semibold) (600)' } }],
    }),
    tsx('const a = <div style={{ fontWeight: "bold", lineHeight: 1.1 }} />;', { errors: [{ messageId: 'fontWeight' }, { messageId: 'lineHeight' }] }),
    tsx('const a = <div style={{ lineHeight: "22px" }} />;', { errors: errs('lineHeight') }),
    // z-index
    tsx('const a = <div style={{ zIndex: 9999 }} />;', { errors: [{ messageId: 'zIndex', data: { prop: 'z-index', value: '9999', min: 30 } }] }),
    // re-declared tokens
    tsx('const a = <div style={{ "--mg-ink": "var(--mg-mute)" } as React.CSSProperties} />;', { errors: errs('redeclareFixed') }),
    tsx('const a = <div style={{ "--mg-row": "20px" } as React.CSSProperties} />;', {
      errors: [{ messageId: 'adjustableRange', data: { name: 'mg-row', value: '20px', min: 36, max: 48, guideline: 'Density: rows 36–48px' } }],
    }),
    tsx('const a = <div style={{ "--mg-section": "8rem" } as React.CSSProperties} />;', { errors: errs('adjustableUnit') }),
    tsx('const a = <div style={{ "--mg-gutter": "12px" } as React.CSSProperties} />;', { errors: errs('redeclareUnknown') }),
    tsx('el.style.setProperty("--mg-rail", "400px");', { errors: errs('adjustableRange') }),
    // other syntactic homes: style strings, CSS-in-JS templates, typed objects, el.style
    tsx('const a = <div style="box-shadow: 0 0 2px var(--mg-line); border-radius: 12px" />;', { errors: [{ messageId: 'shadow' }, { messageId: 'radius' }] }),
    tsx('const Card = styled.div`\n  border-radius: 16px;\n  transition: all 0.2s;\n`;', { errors: [{ messageId: 'radius' }, { messageId: 'transitionAll' }, { messageId: 'duration' }] }),
    tsx('const s: React.CSSProperties = { boxShadow: "inset 0 0 0 1px var(--mg-line)" };', { errors: errs('shadow') }),
    tsx('el.style.borderRadius = "999px";', { errors: errs('radius') }),
    tsx('const css = `.root { --mg-ink: var(--mg-bg); }`;', { errors: errs('redeclareFixed') }),
    // SVG gradient and filter elements
    tsx('const a = <svg><defs><linearGradient id="g" /></defs></svg>;', { errors: [{ messageId: 'svgGradient', data: { element: 'linearGradient' } }] }),
    tsx('const a = <svg><filter id="f"><feGaussianBlur stdDeviation={4} /></filter></svg>;', { errors: errs('svgFilter') }),
    // utility classes
    tsx('const a = <div className="shadow-lg rounded-full bg-gradient-to-r backdrop-blur-md transition-all" />;', { errors: errs('utility', 5) }),
    tsx('const a = <div className={cn("p-4", "hover:shadow-xl")} />;', { errors: errs('utility') }),
  ],
});

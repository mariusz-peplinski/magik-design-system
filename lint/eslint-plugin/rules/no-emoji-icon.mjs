import { findEmoji, iconFontClasses } from '../../glyphs.mjs';
import { attrName, calleeName, classPieces, reportText, unwrap } from '../utils.mjs';

const SKIP_CALLS = /^(?:console\.\w+|logger\.\w+|log|debug|assert|require|import|Error|TypeError|RangeError|describe|it|test)$/;

export default {
  meta: {
    type: 'suggestion',
    docs: {
      description: 'Disallow emoji, glyphs outside the bundled Mono font and icon-font classes in JSX and UI strings; glyphs come from the Mono font.',
      url: 'https://github.com/mariusz-peplinski/magik-design-system/blob/main/lint/eslint-plugin/docs/no-emoji-icon.md',
      recommended: true,
    },
    messages: {
      emoji: "Emoji '{{value}}' in UI text. Magik uses no emoji as icons or decoration: glyphs come from the bundled Mono font ({{fix}}). Say it with a word, or a covered glyph: ← ↑ → ↓ ✓ × ▪ ▫ » · … ^.",
      glyph: "Glyph '{{value}}' is not usable in Magik: it is not in the bundled Mono font, or it is a forbidden shade ({{fix}}). Covered glyphs: ASCII, ▁…█, ▏…▉, quadrants ▖…▟, ▪ ▫ ■ □ ● ○ ◦ •, braille, box drawing, ← ↑ → ↓ ✓ × » · … ^.",
      iconFont: "Icon-font class '{{value}}'. Magik uses no icon fonts: the font is not loaded, the glyph is not in the Mono font, and screen readers get nothing. Use a word, a covered glyph from the Mono font (← ↑ → ↓ ✓ × ▪ ▫ …) with aria-hidden, or the component's own glyph (Button `glyph`, MenuItem `danger`).",
    },
    schema: [],
  },
  create(context) {
    const report = (node, text, from = 0) => {
      for (const hit of findEmoji(text)) {
        const fix = hit.substitute ? `write ${hit.substitute} instead` : 'no emoji has a Magik equivalent';
        from = reportText(context, node, hit.value, { messageId: hit.kind, data: { value: hit.value, fix } }, from);
      }
      return from;
    };

    const skipped = (node) => {
      for (let p = node.parent, guard = 0; p && guard < 6; p = p.parent, guard++) {
        if (p.type === 'ImportDeclaration' || p.type === 'ExportNamedDeclaration' && p.source || p.type === 'ExportAllDeclaration') return true;
        if (p.type === 'CallExpression' || p.type === 'NewExpression') return SKIP_CALLS.test(calleeName(p.callee));
        if (p.type === 'JSXElement' || p.type === 'JSXAttribute') return false;
      }
      return false;
    };

    return {
      JSXText(node) {
        report(node, node.value);
      },
      Literal(node) {
        if (typeof node.value !== 'string' || skipped(node)) return;
        report(node, node.value);
      },
      TemplateLiteral(node) {
        if (skipped(node)) return;
        let from = 0;
        for (const q of node.quasis) from = report(node, q.value.cooked ?? q.value.raw ?? '', from) ?? from;
      },
      JSXAttribute(node) {
        const name = attrName(node);
        if (name !== 'className' && name !== 'class') return;
        const v = node.value?.type === 'JSXExpressionContainer' ? unwrap(node.value.expression) : node.value;
        const pieces = classPieces(context, v);
        const all = pieces.flatMap((p) => p.text.split(/\s+/).filter(Boolean));
        const hits = new Set(iconFontClasses(all));
        for (const piece of pieces) {
          let from = 0;
          for (const cls of piece.text.split(/\s+/)) if (hits.has(cls)) from = reportText(context, piece.node, cls, { messageId: 'iconFont', data: { value: cls } }, from);
        }
      },
    };
  },
};

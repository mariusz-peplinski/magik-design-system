import { errs, ruleTester, tsx } from './helpers.mjs';
import rule from '../rules/no-mg-class.mjs';

ruleTester.run('magik/no-mg-class', rule, {
  valid: [
    tsx('const a = <Button variant="primary">Save</Button>;'),
    tsx('const a = <div className="app-toolbar">x</div>;'),
    // the scope root and the reading wrapper are set by hand on purpose
    tsx('const a = <main className="mg">x</main>;'),
    tsx('const a = <article className="mg-reading">x</article>;'),
    // words that merely contain mg
    tsx('const a = <img className="img-mg2 svgmg" />;'),
    // querying the DS markup is fine
    tsx('document.querySelector(".mg-btn");'),
    tsx('el.closest(".mg-menu");'),
    // allow option
    tsx('const a = <a className="mg-link" href="/">Home</a>;', { options: [{ allow: ['mg-link'] }] }),
    tsx('const a = <div className="mg-alert mg-alert--warn">x</div>;', { options: [{ allow: ['mg-alert'] , allowUnowned: true }] }),
    // non-class attributes and prose
    tsx('const a = <p title="mg-btn">mg-btn is the class</p>;'),
  ],
  invalid: [
    // string literal: the owner is named
    tsx('const a = <button className="mg-btn mg-btn--primary">Save</button>;', {
      errors: [
        { messageId: 'owned', data: { name: 'mg-btn', owner: 'Button', from: 'magik-design-system/react' } },
        { messageId: 'owned', data: { name: 'mg-btn--primary', owner: 'Button', from: 'magik-design-system/react' } },
      ],
    }),
    // an invented modifier of a real block
    tsx('const a = <span className="mg-tag--neon">x</span>;', { errors: [{ messageId: 'family', data: { name: 'mg-tag--neon', owner: 'Tag', block: 'mg-tag', from: 'magik-design-system/react' } }] }),
    // a class that does not exist at all
    tsx('const a = <div className="mg-hero-banner">x</div>;', { errors: errs('unknown') }),
    // a real class no component renders
    tsx('const a = <a className="mg-link" href="/">Home</a>;', { errors: errs('noComponent') }),
    // template literal, with a built name
    tsx('const v = "ghost"; const a = <button className={`mg-btn mg-btn--${v}`}>x</button>;', {
      errors: [{ messageId: 'owned' }, { messageId: 'dynamic', data: { name: 'mg-btn--', owner: 'Button', from: 'magik-design-system/react' } }],
    }),
    // clsx / cn / classnames: strings, objects, arrays
    tsx('const on = true; const a = <div className={clsx("mg-card", { "mg-card--raised": on })} />;', { errors: errs('owned', 2) }),
    tsx('const on = true; const a = <div className={clsx("mg-card", { "mg-card--selected": on })} />;', { errors: [{ messageId: 'owned' }, { messageId: 'family' }] }),
    // a modifier of a sub-component's root belongs to the sub-component
    tsx('const a = <button className="mg-menu__item mg-menu__item--danger">Delete</button>;', {
      errors: [
        { messageId: 'owned', data: { name: 'mg-menu__item', owner: 'MenuItem', from: 'magik-design-system/react' } },
        { messageId: 'owned', data: { name: 'mg-menu__item--danger', owner: 'MenuItem', from: 'magik-design-system/react' } },
      ],
    }),
    tsx('const a = <div className={cn(["mg-kbd"], false && "mg-tag")} />;', { errors: errs('owned', 2) }),
    tsx('const a = <div className={classNames({ ["mg-status"]: true })} />;', { errors: errs('owned') }),
    // ternary, logical, concatenation
    tsx('const on = true; const a = <div className={on ? "mg-menu" : "x"} />;', { errors: errs('owned') }),
    tsx('const on = true; const a = <div className={"x " + (on && "mg-progress")} />;', { errors: errs('owned') }),
    tsx('const size = "sm"; const a = <div className={"mg-btn--" + size} />;', { errors: errs('dynamic') }),
    // a const declared elsewhere in the file
    tsx('const cls = "mg-dialog"; const a = <div className={cls} />;', { errors: errs('owned') }),
    tsx('const styles = { box: "mg-table" }; const a = <div className={styles.box} />;', { errors: errs('owned') }),
    // [...].join(" ")
    tsx('const a = <div className={["mg-select", "x"].join(" ")} />;', { errors: errs('owned') }),
    // DOM APIs
    tsx('el.className = "mg-input";', { errors: errs('owned') }),
    tsx('el.classList.add("mg-check");', { errors: errs('owned') }),
    tsx('el.setAttribute("class", "mg-radio");', { errors: errs('owned') }),
    // a class on a Magik component (restyling it)
    tsx('const a = <Button className="mg-btn--danger">x</Button>;', { errors: errs('owned') }),
    // HTML in a string
    tsx('el.innerHTML = `<button class="mg-btn">Go</button>`;', { errors: errs('owned') }),
    // createElement
    tsx('React.createElement("div", { className: "mg-kbd" });', { errors: errs('owned') }),
    // allow replaces the default list
    tsx('const a = <main className="mg">x</main>;', { options: [{ allow: [] }], errors: errs('noComponent') }),
  ],
});

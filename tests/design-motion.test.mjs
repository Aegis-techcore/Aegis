import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const read = (file) => readFile(new URL('../' + file, import.meta.url), 'utf8');

test('hero motion begins automatically and uses a sharpened version of the original brand mark', async () => {
  const page = await read('app/page.jsx');
  const css = await read('app/globals.css');
  const logo = await read('app/components/LogoLink.jsx');
  const symbol = await read('public/aegis-mark-v2.svg');
  assert.match(page, /<HeroAtmosphere\s*\/>/);
  assert.match(page, /<HeroOrbit\s*\/>/);
  assert.match(page, /src="\/aegis-mark-v2\.svg"/);
  assert.match(logo, /src="\/aegis-mark-v2\.svg"/);
  assert.match(symbol, /viewBox="0 0 256 216"/);
  assert.match(css, /animation:\s*aegis-line-unveil/);
  assert.match(css, /animation:\s*aegis-orbit-outer[^}]*infinite/);
  assert.match(css, /animation:\s*aegis-mark-float[^}]*infinite/);
  assert.match(css, /animation:\s*aegis-symbol-unveil/);
});

test('continuous light effects pause while offscreen and respect reduced motion', async () => {
  const field = await read('app/components/FluxField.jsx');
  const director = await read('app/components/MotionDirector.jsx');
  const css = await read('app/globals.css');
  assert.match(field, /requestAnimationFrame/);
  assert.match(field, /IntersectionObserver/);
  assert.match(field, /document\.hidden/);
  assert.match(field, /prefers-reduced-motion: reduce/);
  assert.match(field, /cancelAnimationFrame/);
  assert.match(director, /--scene-progress/);
  assert.match(director, /--hero-scroll/);
  assert.match(css, /animation-play-state:\s*paused/);
});

test('motion respects reduced-motion preference and never requires a click', async () => {
  const css = await read('app/globals.css');
  const motion = await read('app/components/MotionDirector.jsx');
  const layout = await read('app/layout.jsx');
  assert.match(layout, /<MotionDirector\s*\/>/);
  assert.match(motion, /IntersectionObserver/);
  assert.match(motion, /prefers-reduced-motion: reduce/);
  assert.match(motion, /focusin/);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(css, /\[data-motion\]\[data-motion-state="pending"\]/);
  assert.doesNotMatch(motion, /addEventListener\(['"]click/);
});

test('responsive hero and chat have small-screen width and viewport constraints', async () => {
  const css = await read('app/globals.css');
  assert.match(css, /@media\s*\(max-width:\s*900px\)/);
  assert.match(css, /\.aegis-hero__layout\s*\{[^}]*grid-template-columns:\s*1fr/);
  assert.match(css, /\.aegis-chat__panel\s*\{[^}]*max-height:\s*calc\(100dvh/);
  assert.match(css, /@media\s*\(max-width:\s*480px\)/);
});

test('calculator estimates are deterministic across all project sizes and service selections', async () => {
  const source = await read('app/kalkylator/page.jsx');
  const declarations = source.slice(source.indexOf('const projectSizes'), source.indexOf('export default function'));
  const start = 'const estimate = useMemo(() => {';
  const end = '}, [projectSize, selectedServices]);';
  assert.ok(source.includes(start) && source.includes(end));
  const functionBody = source.slice(source.indexOf(start) + start.length, source.indexOf(end));
  const evaluate = vm.runInNewContext(declarations + '; (projectSize, selectedServices) => {' + functionBody + '}');
  const sizes = { small: [0.5, 10], medium: [2, 25], large: [5, 40] };
  const services = [
    ['frontend', 0.75, 10], ['backend', 1, 12], ['database', 0.5, 8],
    ['security', 1.25, 18], ['iot', 2, 24], ['ai', 1.5, 20], ['game', 2.5, 25]
  ];
  for (const [size, [baseWeeks, baseComplexity]] of Object.entries(sizes)) {
    for (let mask = 0; mask < 128; mask++) {
      const selected = Object.fromEntries(services.map(([id], index) => [id, Boolean(mask & (1 << index))]));
      const active = services.filter(([id]) => selected[id]);
      const result = evaluate(size, selected);
      assert.equal(result.weeks, (baseWeeks + active.reduce((sum, item) => sum + item[1], 0)).toFixed(1));
      assert.equal(result.complexity, Math.min(100, baseComplexity + active.reduce((sum, item) => sum + item[2], 0)));
      assert.ok(result.stack.length > 0);
      assert.equal(new Set(result.stack).size, result.stack.length);
    }
  }
});

test('Hemsidor is removed from navigation while legacy bookmarks still redirect to services', async () => {
  const header = await read('app/components/Header.jsx');
  const redirect = await read('app/hemsidor/page.jsx');
  const services = await read('app/tjanster/page.jsx');
  assert.doesNotMatch(header, /\["\/hemsidor", "Hemsidor"\]/);
  assert.match(redirect, /redirect\('\/tjanster\?service=fullstack'\)/);
  assert.match(services, /new URLSearchParams\(window\.location\.search\)\.get\("service"\)/);
});

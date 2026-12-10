// The serial page's static HTML as strings, built from locales/serial/<code>.js. No DOM, so scripts/build-serial.mjs can write it into
// serial/index.html (search engines and no-JS visitors then get the intro); src/ui/serial.js adds the tabs afterwards.
import { esc } from './guide-svg.js';

const HOW_KEYS = ['serial.how.1', 'serial.how.2', 'serial.how.3'];

/** Everything inside <main>. `home` is the programmer page in the same language ('/' for English, '/vi/' ...). */
export function mainHtml(s, home = '/') {
  return [
    `<section class="g-hero"><h1>${esc(s['serial.h1'])}</h1><p class="g-lead">${esc(s['serial.lead'])}</p></section>`,
    `<section class="g-sec" aria-labelledby="serial-how">
    <div class="sec-head"><h2 id="serial-how"><span class="no" aria-hidden="true">01</span><span>${esc(s['serial.how.title'])}</span></h2></div>
    <ol class="g-steps">${HOW_KEYS.map((k) => `<li>${esc(s[k])}</li>`).join('')}</ol>
  </section>`,
    `<section class="g-sec" id="serial-app" aria-labelledby="serial-enter">
    <div class="sec-head"><h2 id="serial-enter"><span class="no" aria-hidden="true">02</span><span>${esc(s['serial.enter.title'])}</span></h2></div>
    <div id="serial-slot"><noscript><p class="g-muted">${esc(s['serial.noscript'])}</p></noscript></div>
  </section>`,
    `<footer class="g-sec g-foot">
    <p class="g-muted">${esc(s['serial.footer.disclaimer'])}</p>
    <p><a class="g-back" href="${home}">${esc(s['serial.footer.back'])}</a></p>
  </footer>`,
  ].join('\n  ');
}

/** JSON-LD: a HowTo for reading the serial. */
export function jsonLd(s) {
  const howto = {
    '@type': 'HowTo', name: s['serial.howtoName'],
    step: HOW_KEYS.map((k, i) => ({ '@type': 'HowToStep', position: i + 1, text: s[k] })),
  };
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': [howto] }, null, 1).replace(/</g, '\\u003c');
}

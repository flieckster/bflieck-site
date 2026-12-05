import resume from './resumeData.json';
import './portfolio.css';

const linkedin = 'https://www.linkedin.com/in/brianflieck/';
const safe = (value) => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export const renderPortfolio = () => `
<div class="pf">
<a class="pf-skip" href="#main-content">Skip to content</a>
<header class="pf-nav pf-wrap">
 <a class="pf-brand brand" href="#/" aria-label="Brian Flieck home">BRIAN FLIECK<span class="pf-brand-period">.</span></a>
 <nav aria-label="Main navigation"><a href="#impact">Impact</a><a href="#selected-work">Selected work</a><a href="#experience">Experience</a></nav>
 <a class="pf-button pf-orange pf-nav-contact" href="#contact">Let’s talk</a>
</header>
<main id="main-content">
 <section class="pf-hero pf-wrap" aria-labelledby="portfolio-title">
  <div class="pf-hero-copy">
   <p class="pf-eyebrow">Creative technology +<br>marketing operations</p>
   <h1 id="portfolio-title">Good work.<br><span>Better<br class="pf-desktop-break"> systems.</span></h1>
   <p class="pf-intro">I’m Brian. I connect people, process, and technology to help creative teams do their best work.</p>
   <div class="pf-actions"><a class="pf-button pf-blue" href="#selected-work">Explore my work</a><a class="pf-button pf-outline" href="#resume-print">View résumé</a></div>
   <a class="pf-linkedin" href="${linkedin}" target="_blank" rel="noopener noreferrer">Connect on LinkedIn <span aria-hidden="true">↗</span><span class="pf-sr"> (opens in a new tab)</span></a>
  </div>
  <figure class="pf-hero-art"><img src="/images/hero.webp" width="1024" height="1024" fetchpriority="high" alt="People, process, and technology connected in a continuous loop" /></figure>
 </section>
 <div class="pf-specialties pf-wrap" aria-label="Specialties"><span>Adobe Workfront</span><span>Workflow strategy</span><span>AI-enabled transformation</span></div>
 <section class="pf-impact" id="impact" aria-labelledby="impact-title">
  <div class="pf-wrap">
   <h2 id="impact-title" class="pf-reveal">A little less friction.<br class="pf-mobile-break"> A lot more impact.</h2>
   <div class="pf-metrics">
    <article class="pf-reveal"><p class="pf-number">23%</p><h3>Reduced time-to-market</h3><p>Workfront process redesign and automation.</p></article>
    <article class="pf-reveal"><p class="pf-number pf-words">More<br>capacity</p><h3>Less manual forecasting</h3><p>Giving a project coordinator time back for creative project work.</p></article>
    <article class="pf-reveal"><p class="pf-number">99.9%</p><h3>Production SLA maintained</h3><p>Better tracking, handoffs, and delivery accuracy.</p></article>
   </div>
  </div>
 </section>
 <section class="pf-work pf-wrap" id="selected-work" aria-labelledby="work-title">
  <div class="pf-section-heading pf-reveal"><p class="pf-eyebrow">Selected work</p><h2 id="work-title">Built to make work flow.</h2></div>
  <article class="pf-project pf-reveal" id="red-ink">
   <figure><img src="/images/red-ink.webp" width="1536" height="1024" loading="lazy" alt="A creative brief flowing into content and editing tools" /></figure>
   <div class="pf-project-copy"><p class="pf-eyebrow">AI content workspace</p><h3>RED Ink</h3><h4>A better path from brief to content.</h4><p>Generate content from creative briefs, refine it in the markup editor, and build new briefs in an add-on tab.</p>
   <ul class="pf-capabilities"><li>Brief-to-content generation</li><li>Markup editor</li><li>Creative Brief Creator tab</li></ul></div>
  </article>
  <article class="pf-project pf-project-reverse pf-reveal" id="red-heat">
   <figure><img src="/images/red-heat.webp" width="1536" height="1024" loading="lazy" alt="Capacity columns, a calendar, and project assignments representing resource planning" /></figure>
   <div class="pf-project-copy"><p class="pf-eyebrow">Agency resource planning</p><h3>RED Heat</h3><h4>See the workload.<br>Stay ahead of it.</h4><p>Monitor hours by role, individual workloads, PTO, and project distribution across the agency—helping resource managers spot overloads and staffing constraints.</p><p>Forecast projects are automatically sized from submitted issues, kept in sync as start time, size, or status changes, and retired when the issue becomes a project.</p><p class="pf-outcome">Less forecast maintenance.<br>More time for creative project work.</p></div>
  </article>
  <article class="pf-project pf-reveal" id="audience-personas">
   <figure><img src="/images/audience.webp" width="1536" height="1024" loading="lazy" alt="A creative brief and email connected to multiple audience perspectives and assessments" /></figure>
   <div class="pf-project-copy"><p class="pf-eyebrow">AI Audience Personas</p><span class="pf-status">MVP · In development</span><h3 class="pf-persona-title">Connect creative intent with audience response.</h3><p>Review creative briefs and finished email assets through simulated audience perspectives. Compare assessments with available Salesforce or Adobe Journey data.</p><p class="pf-outcome">The vision: an agency testing engine for email creative performance.</p></div>
  </article>
 </section>
 <section class="pf-experience pf-wrap pf-reveal" id="experience" aria-labelledby="experience-title">
  <p class="pf-eyebrow">Experience</p><h2 id="experience-title">Built on creative experience.</h2>
  <div class="pf-career">${resume.experience.map(job => `<article class="pf-job"><p class="pf-date">${safe(job.dates.replaceAll(' - ', '–'))}</p><h3>${safe(job.company)}</h3><p>${safe(job.role.replace(' - ', ' — '))}</p></article>`).join('')}</div>
  <a class="pf-text-link" href="#resume-print">Explore my full résumé <span aria-hidden="true">↗</span></a>
 </section>
 <section class="pf-contact" id="contact" aria-labelledby="contact-title"><div class="pf-wrap">
  <p class="pf-eyebrow">Let’s connect</p><h2 id="contact-title">Let’s make work<br>work better.</h2>
  <div class="pf-contact-bottom"><a class="pf-button pf-orange" href="mailto:brianflieck@gmail.com">Say hello</a><a class="pf-contact-link" href="${linkedin}" target="_blank" rel="noopener noreferrer">LinkedIn <span aria-hidden="true">↗</span><span class="pf-sr"> (opens in a new tab)</span></a><a class="pf-contact-email" href="mailto:brianflieck@gmail.com">brianflieck@gmail.com</a><span>Coatesville, PA</span></div>
 </div></section>
</main><footer class="pf-footer pf-wrap"><span>© ${new Date().getFullYear()} Brian Flieck</span><a href="#/">Back to top ↑</a></footer>
</div>`;

let revealObserver;
export function bindPortfolio() {
 revealObserver?.disconnect();
 const targets = document.querySelectorAll('.pf-reveal');
 if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
   if (entry.isIntersecting) { entry.target.classList.add('pf-visible'); revealObserver.unobserve(entry.target); }
  }), { threshold: 0.08 });
  targets.forEach(el => { el.classList.add('pf-will-reveal'); revealObserver.observe(el); });
 }
 document.querySelectorAll('.pf a[href^="#"]').forEach(link => link.addEventListener('click', event => {
  const hash = link.getAttribute('href');
  if (event.shiftKey || hash === '#resume-print') return;
  const target = hash === '#/' ? document.querySelector('.pf') : document.getElementById(hash.slice(1));
  if (!target) return;
  event.preventDefault();
  history.replaceState(null, '', hash);
  target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
 }));
}

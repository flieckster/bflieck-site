import resumeData from "./resumeData.json";
import { renderPortfolio, bindPortfolio } from "./portfolio.js";
import "./styles.css";
import { calculateJobFitScore, getApplyRecommendation } from "./jobFit.js";

const resumeTextUrl = new URL("../documents/Brian Flieck Resume.txt", import.meta.url).href;
const localResumeKey = "bflieck-resume-draft";
const jobHistoryKey = "bflieck-job-fit-history";
const editorApiKeySessionKey = "bflieck-resume-api-key";
const tailoredResumeKey = "bflieck-tailored-resume-draft";
const editorPassword = "To@sty";
const editorUnlockKey = "bflieck-resume-editor-unlocked";

let activeResume = structuredClone(resumeData);
let jobAnalysis = null;
let jobFit = null;
let tailoredResumeDraft = null;

const escapeHtml = (value = "") =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const toLines = (items = []) => items.join("\n");
const fromLines = (value = "") => value.split("\n").map((item) => item.trim()).filter(Boolean);
const compact = (items = []) => items.filter(Boolean).join("\n");
const shouldShowProfile = (resume) => resume.showProfile !== false;

const formatResumeText = (resume) =>
  `${resume.name.first} ${resume.name.last}
${resume.title}

${resume.contact.join(" | ")}

SUMMARY
${resume.headline}

${shouldShowProfile(resume) ? `PROFILE
${resume.profileTitle}
${resume.profile}

` : ""}
${resume.showProductLeadership !== false && resume.productLeadership?.length ? `PRODUCT LEADERSHIP
${resume.productLeadership.map((item) => `- ${item}`).join("\n")}

` : ""}
IMPACT
${resume.accomplishments.filter((item) => item.show !== false).map((item) => `- ${item.metric}: ${item.title}. ${item.description}`).join("\n")}

EXPERIENCE
${resume.experience
  .map(
    (job) => `${job.role} | ${job.company} | ${job.dates}
${job.bullets.map((bullet) => `- ${bullet}`).join("\n")}`,
  )
  .join("\n\n")}

EARLY CAREER
${resume.earlyCareer.map((item) => `- ${item.company}: ${item.details}`).join("\n")}

SKILLS
${resume.skills.map((group) => `${group.group}: ${group.items.join(", ")}`).join("\n")}

EDUCATION
${resume.education.map((school) => compact([school.school, ...school.details])).join("\n\n")}
`;

const loadDraft = () => {
  const draft = window.localStorage.getItem(localResumeKey);
  if (draft) {
    try { activeResume = JSON.parse(draft); }
    catch { window.localStorage.removeItem(localResumeKey); }
  }
  if (!tailoredResumeDraft) {
    try { tailoredResumeDraft = JSON.parse(window.localStorage.getItem(tailoredResumeKey) || "null"); }
    catch { window.localStorage.removeItem(tailoredResumeKey); }
  }
};

const saveDraft = () => {
  window.localStorage.setItem(localResumeKey, JSON.stringify(activeResume, null, 2));
};

const saveTailoredDraft = () => {
  if (tailoredResumeDraft) window.localStorage.setItem(tailoredResumeKey, JSON.stringify(tailoredResumeDraft));
  else window.localStorage.removeItem(tailoredResumeKey);
};

const unlockResumeEditor = ({ forcePrompt = false } = {}) => {
  if (!forcePrompt && window.sessionStorage.getItem(editorUnlockKey) === "true") return true;

  const attempt = window.prompt("Enter the resume editor password.");
  if (attempt === editorPassword) {
    window.sessionStorage.setItem(editorUnlockKey, "true");
    return true;
  }

  window.alert("Incorrect password.");
  window.location.hash = "#/";
  return false;
};

const projectGroups = [
  {
    slug: "sla-workfront-dashboard",
    category: "Workfront Systems",
    title: "Enterprise SLA Visibility & Reporting Framework",
    image:
      "https://images.squarespace-cdn.com/content/v1/51755529e4b0152c1903f6df/545c9f2e-f99d-4c14-afc8-46ce90d91437/REDslap1.jpg?format=1000w",
    images: [
      "https://images.squarespace-cdn.com/content/v1/51755529e4b0152c1903f6df/545c9f2e-f99d-4c14-afc8-46ce90d91437/REDslap1.jpg?format=1600w",
      "https://images.squarespace-cdn.com/content/v1/51755529e4b0152c1903f6df/de3cfffd-9419-4591-94a2-cacd542c5cd2/REDsladetails.jpg?format=1600w",
      "https://images.squarespace-cdn.com/content/v1/51755529e4b0152c1903f6df/7cedcceb-b0f3-4509-b49c-df4c5b52a790/REDslapage3.jpg?format=1600w",
    ],
    summary:
      "A custom Workfront API dashboard that shows group projects, SLA health, planned versus actual milestone dates, issue duration, and timeline adjustments caused by project issues.",
  },
  {
    slug: "dynamic-workflow-chart",
    category: "Workflow Automation",
    title: "Automated Resource Visibility & Workflow Monitoring",
    image:
      "https://images.squarespace-cdn.com/content/v1/51755529e4b0152c1903f6df/1569877842715-BHYJGAJ5H0TI2PWRTKST/01_sm.gif?format=1000w",
    images: [
      "https://images.squarespace-cdn.com/content/v1/51755529e4b0152c1903f6df/1569877842715-BHYJGAJ5H0TI2PWRTKST/01_sm.gif?format=1600w",
    ],
    summary:
      "A Google Charts workflow monitor that refreshed every 10 minutes, read image folders, surfaced due dates, and color-coded metadata so production teams could see what was ready to work.",
  },
  {
    slug: "dynamic-image-product-lookup",
    category: "Production Utility",
    title: "Production Asset Intelligence System",
    summary:
      "An AppleScript droplet that let production staff drop in a file and retrieve product descriptions and color codes, reducing manual Workhorse lookups during image editing.",
  },
  {
    slug: "under-armour-lights-out",
    category: "E-commerce Video",
    title: "Cross-Functional Creative Production Initiative",
    image:
      "https://images.squarespace-cdn.com/content/v1/51755529e4b0152c1903f6df/1578095189635-VS10MEABV9OP8ELYU4Y9/UAbefore.gif?format=1000w",
    images: [
      "https://images.squarespace-cdn.com/content/v1/51755529e4b0152c1903f6df/1578095189635-VS10MEABV9OP8ELYU4Y9/UAbefore.gif?format=1600w",
      "https://images.squarespace-cdn.com/content/v1/51755529e4b0152c1903f6df/1578096660551-9NESG678RV1LNYDI5YKE/Screen+Shot+2020-01-03+at+7.10.46+PM.png?format=1600w",
    ],
    summary:
      "A 360 shoe spin concept shot twice, once normally and once with controlled low-light reflection, then composited to show reflective performance in the same production framework.",
  },
  {
    slug: "digital-overlay",
    category: "Retouching",
    title: "Editorial Review & Quality Assurance Workflow",
    image:
      "https://images.squarespace-cdn.com/content/v1/51755529e4b0152c1903f6df/1407977689844-E5D7DF1CSNWJXFTOD298/step3.jpg?format=1000w",
    images: [
      "https://images.squarespace-cdn.com/content/v1/51755529e4b0152c1903f6df/1407977690035-38QNXMY1OTC84F3EML0W/step1.jpg?format=1600w",
      "https://images.squarespace-cdn.com/content/v1/51755529e4b0152c1903f6df/1407977689850-J233BD3IMF5OPMKMLTS8/step2.jpg?format=1600w",
      "https://images.squarespace-cdn.com/content/v1/51755529e4b0152c1903f6df/1407977689844-E5D7DF1CSNWJXFTOD298/step3.jpg?format=1600w",
    ],
    summary:
      "A practical Photoshop problem-solving example: remove a polka-dot print, rebuild the garment tone, and overlay a leopard pattern while preserving the structure of the suit.",
  },
  {
    slug: "luma-color-changes",
    category: "Content Scale",
    title: "AI-Assisted Creative Production Workflow",
    video: "https://player.vimeo.com/video/101630008",
    summary:
      "A rapid content-scaling project that created hundreds of colorway variations from original fashion files to support a Magento color-search demo in under two weeks.",
  },
  {
    slug: "tumi-motion-studies",
    category: "Motion Concepts",
    title: "TUMI Motion Studies",
    video: "https://www.youtube.com/embed/KlYs3TRB9tM",
    videos: [
      {
        title: "TUMI Parallax Concept",
        src: "https://www.youtube.com/embed/KlYs3TRB9tM",
      },
      {
        title: "TUMI Stop Motion Animation",
        src: "https://player.vimeo.com/video/139271909",
        className: "portrait-video",
      },
    ],
    summary:
      "Parallax, stop-motion, and reflective-product concepts using static product assets, retouching consistency, and lightweight animation to extend e-commerce storytelling.",
  },
  {
    slug: "best-in-coat",
    category: "Brand Build",
    title: "Best In Coat",
    image:
      "https://images.squarespace-cdn.com/content/v1/51755529e4b0152c1903f6df/1570375713078-GJ3IGK6CQURB7XS03T2W/IMG_4008.JPG?format=1000w",
    images: [
      "https://images.squarespace-cdn.com/content/v1/51755529e4b0152c1903f6df/1570375713078-GJ3IGK6CQURB7XS03T2W/IMG_4008.JPG?format=1600w",
      "https://images.squarespace-cdn.com/content/v1/51755529e4b0152c1903f6df/1570375723065-M754PESUS9DB2PIGUE4B/IMG_7671.JPG?format=1600w",
      "https://images.squarespace-cdn.com/content/v1/51755529e4b0152c1903f6df/1570375730842-X1DEKBKITRQK11RL8MB7/IMG_8103.JPG?format=1600w",
      "https://images.squarespace-cdn.com/content/v1/51755529e4b0152c1903f6df/1570375701149-RXC9VA6509YY8N5IIDS4/IMG_1606.jpg?format=1600w",
      "https://images.squarespace-cdn.com/content/v1/51755529e4b0152c1903f6df/1570375732774-F91B5KG465145NHHS44R/IMG_8033.JPG?format=1600w",
      "https://images.squarespace-cdn.com/content/v1/51755529e4b0152c1903f6df/1570375714728-V689KAYD6ZAV93MSZ5CK/IMG_3974.JPG?format=1600w",
    ],
    summary:
      "A small-business concept built from an empty space into a full brand, retail environment, and online presence.",
  },
];

const renderHeader = () => `
  <header class="site-header">
    <a class="brand" href="#/" aria-label="Brian Flieck home">Brian Flieck <span>Creative Operations</span></a>
    <nav aria-label="Primary navigation">
      ${shouldShowProfile(activeResume) ? `<a href="#about">About</a>` : ""}
      ${activeResume.showAccomplishments !== false ? `<a href="#impact">Impact</a>` : ""}
      ${activeResume.showExperience !== false ? `<a href="#experience">Experience</a>` : ""}
      <a href="#work">Work</a>
      <a href="#contact">Contact</a>
      <a class="nav-button" href="mailto:brianflieck@gmail.com">Get in touch</a>
    </nav>
  </header>
`;

const renderContactItem = (item) => {
  if (item.includes("@")) return `<a href="mailto:${escapeHtml(item)}">${escapeHtml(item)}</a>`;
  if (item.startsWith("linkedin.com")) return `<a href="https://${escapeHtml(item)}/">${escapeHtml(item)}</a>`;
  if (item.startsWith("www.")) return `<span>${escapeHtml(item)}</span>`;
  return `<span>${escapeHtml(item)}</span>`;
};

const renderResumeSections = (resume) => `
  <section class="resume-sheet dark-panel" aria-labelledby="resume-title">
    <div class="hero-lockup">
      <div class="hero-copy">
        <p class="name-kicker">${escapeHtml(resume.title)}</p>
        <h1 id="resume-title"><span>${escapeHtml(resume.name.first)}</span><span>${escapeHtml(resume.name.last)}</span></h1>
        <p class="hero-statement">${escapeHtml(resume.headline)}</p>
      </div>
      <div class="hero-mark" aria-hidden="true"><span></span><strong>ops</strong></div>
    </div>

    <div class="contact-strip" aria-label="Contact details">
      ${resume.contact.map(renderContactItem).join("")}
    </div>

    ${
      shouldShowProfile(resume)
        ? `<section class="profile-section intro-panel" id="profile">
            <div class="section-title">
              <p>Profile</p>
              <h2>${escapeHtml(resume.profileTitle)}</h2>
            </div>
            <p class="profile-copy">${escapeHtml(resume.profile)}</p>
          </section>`
        : ""
    }

    <section class="accomplishments-section" id="accomplishments">
      <div class="section-title">
        <h2>Accomplishments</h2>
        <span aria-hidden="true"></span>
      </div>
      <div class="accomplishment-grid">
        ${resume.accomplishments
          .map(
            (item) => `
              <article>
                <p class="achievement-metric">${escapeHtml(item.metric)}</p>
                <h3>${escapeHtml(item.title)}</h3>
                <p>${escapeHtml(item.description)}</p>
              </article>
            `,
          )
          .join("")}
      </div>
    </section>

    <div class="resume-grid">
      <aside class="sidebar" aria-label="Education and skills">
        <section>
          <div class="section-title compact">
            <h2>Education</h2>
            <span aria-hidden="true"></span>
          </div>
          <div class="stack">
            ${resume.education
              .map(
                (school) => `
                  <article>
                    <h3>${escapeHtml(school.school)}</h3>
                    ${school.details.map((detail) => `<p>${escapeHtml(detail)}</p>`).join("")}
                  </article>
                `,
              )
              .join("")}
          </div>
        </section>

        <section id="skills">
          <div class="section-title compact">
            <h2>Skills</h2>
            <span aria-hidden="true"></span>
          </div>
          ${resume.skills
            .map(
              (group) => `
                <div class="skill-group">
                  <h3>${escapeHtml(group.group)}</h3>
                  <ul>${group.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
                </div>
              `,
            )
            .join("")}
        </section>
      </aside>

      <section class="experience" id="experience" aria-label="Work experience">
        <div class="section-title compact">
          <h2>Work Experience</h2>
          <span aria-hidden="true"></span>
        </div>

        ${resume.experience
          .map(
            (job) => `
              <article class="job ${job.featured ? "featured" : ""}">
                <div class="job-heading">
                  <div>
                    <h3>${escapeHtml(job.company)}</h3>
                    <p>${escapeHtml(job.role)}</p>
                  </div>
                  <p class="date">${escapeHtml(job.dates)}</p>
                </div>
                <ul>${job.bullets.map((bullet) => `<li>${escapeHtml(bullet)}</li>`).join("")}</ul>
              </article>
            `,
          )
          .join("")}

        <div class="early-career">
          ${resume.earlyCareer
            .map(
              (item) => `
                <p><strong>${escapeHtml(item.company)}</strong> <span>${escapeHtml(item.details)}</span></p>
              `,
            )
            .join("")}
        </div>
      </section>
    </div>
  </section>
`;

const getReviewChange = (path) => jobAnalysis?.changes?.find((change) => change.path === path);
const reviewValue = (path, fallback) => getReviewChange(path)?.after ?? fallback;
const reviewAttributes = (path) => getReviewChange(path)
  ? ` data-review-path="${escapeHtml(path)}" tabindex="0"`
  : "";

const renderResumeDocument = (resume, reviewMode = false) => `
  <section class="resume-document" aria-labelledby="resume-document-title">
    <header class="resume-document-hero">
      <div>
        <p class="status-pill"${reviewMode ? reviewAttributes("title") : ""}>${escapeHtml(reviewMode ? reviewValue("title", resume.title) : resume.title)}</p>
        <h1 id="resume-document-title">${escapeHtml(resume.name.first)} ${escapeHtml(resume.name.last)}</h1>
        <p${reviewMode ? reviewAttributes("headline") : ""}>${escapeHtml(reviewMode ? reviewValue("headline", resume.headline) : resume.headline)}</p>
      </div>
      <div class="resume-contact-card">
        ${resume.contact.map((item) => `<span>${escapeHtml(item)}</span>`).join("")}
      </div>
    </header>

    ${
      shouldShowProfile(resume)
        ? `<section class="resume-document-section">
            <p class="section-kicker">Profile</p>
            <h2${reviewMode ? reviewAttributes("profileTitle") : ""}>${escapeHtml(reviewMode ? reviewValue("profileTitle", resume.profileTitle) : resume.profileTitle)}</h2>
            <p class="section-lede"${reviewMode ? reviewAttributes("profile") : ""}>${escapeHtml(reviewMode ? reviewValue("profile", resume.profile) : resume.profile)}</p>
          </section>`
        : ""
    }

    ${
      resume.showProductLeadership !== false && resume.productLeadership?.length
        ? `<section class="resume-document-section">
            <p class="section-kicker">Product Leadership</p>
            <ul class="resume-leadership-list">
              ${resume.productLeadership.map((item, index) => `<li${reviewMode ? reviewAttributes(`productLeadership.${index}`) : ""}>${escapeHtml(reviewMode ? reviewValue(`productLeadership.${index}`, item) : item)}</li>`).join("")}
            </ul>
          </section>`
        : ""
    }

    <section class="resume-document-section">
      <p class="section-kicker">Impact</p>
      <div class="resume-impact-grid">
        ${resume.accomplishments
          .slice(0, 6)
          .map(
            (item, index) => `
              <article>
                <strong${reviewMode ? reviewAttributes(`accomplishments.${index}.metric`) : ""}>${escapeHtml(reviewMode ? reviewValue(`accomplishments.${index}.metric`, item.metric) : item.metric)}</strong>
                <h3${reviewMode ? reviewAttributes(`accomplishments.${index}.title`) : ""}>${escapeHtml(reviewMode ? reviewValue(`accomplishments.${index}.title`, item.title) : item.title)}</h3>
                <p${reviewMode ? reviewAttributes(`accomplishments.${index}.description`) : ""}>${escapeHtml(reviewMode ? reviewValue(`accomplishments.${index}.description`, item.description) : item.description)}</p>
              </article>
            `,
          )
          .join("")}
      </div>
    </section>

    <section class="resume-document-section">
      <div>
        <p class="section-kicker">Experience</p>
        <div class="resume-timeline">
          ${resume.experience.map((job, jobIndex) => `<article><div><h3><span${reviewMode ? reviewAttributes(`experience.${jobIndex}.role`) : ""}>${escapeHtml(reviewMode ? reviewValue(`experience.${jobIndex}.role`, job.role) : job.role)}</span> <span>· ${escapeHtml(job.company)}</span></h3><p>${escapeHtml(job.dates)}</p></div><ul>${job.bullets.map((bullet, bulletIndex) => `<li${reviewMode ? reviewAttributes(`experience.${jobIndex}.bullets.${bulletIndex}`) : ""}>${escapeHtml(reviewMode ? reviewValue(`experience.${jobIndex}.bullets.${bulletIndex}`, bullet) : bullet)}</li>`).join("")}</ul></article>`).join("")}
        </div>
        <div class="resume-early-career">${resume.earlyCareer.map((item) => `<p><strong>${escapeHtml(item.company)}</strong> ${escapeHtml(item.details)}</p>`).join("")}</div>
      </div>
    </section>

    <section class="resume-document-section resume-supporting">
      <div>
        <p class="section-kicker">Skills</p>
        ${resume.skills
          .map(
            (group, groupIndex) => `
              <div class="resume-skill-block">
                <h3${reviewMode ? reviewAttributes(`skills.${groupIndex}.group`) : ""}>${escapeHtml(reviewMode ? reviewValue(`skills.${groupIndex}.group`, group.group) : group.group)}</h3>
                <p>${group.items.map((item, itemIndex) => `<span${reviewMode ? reviewAttributes(`skills.${groupIndex}.items.${itemIndex}`) : ""}>${escapeHtml(reviewMode ? reviewValue(`skills.${groupIndex}.items.${itemIndex}`, item) : item)}</span>`).join(" · ")}</p>
              </div>
            `,
          )
          .join("")}

        <p class="section-kicker">Education</p>
        <div class="resume-education">
          ${resume.education
            .map(
              (school) => `
                <article>
                  <h3>${escapeHtml(school.school)}</h3>
                  ${school.details.map((detail) => `<p>${escapeHtml(detail)}</p>`).join("")}
                </article>
              `,
            )
            .join("")}
        </div>
      </div>
    </section>
    ${reviewMode && jobAnalysis?.changes?.length ? `<div class="ai-review-bubble" hidden></div>` : ""}
  </section>
`;

const renderDecorativePdfResumeDocument = (resume) => `
  <section class="pdf-resume" aria-labelledby="pdf-resume-title">
    <header class="pdf-resume-header">
      <div>
        <p class="pdf-kicker">${escapeHtml(resume.title)}</p>
        <h1 id="pdf-resume-title">${escapeHtml(resume.name.first)} ${escapeHtml(resume.name.last)}</h1>
      </div>
      <ul>
        ${resume.contact.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
      </ul>
    </header>

    <section class="pdf-section pdf-summary">
      <h2>Summary</h2>
      <p>${escapeHtml(resume.headline)}</p>
    </section>

    ${
      shouldShowProfile(resume)
        ? `<section class="pdf-section pdf-profile">
            <h2>Profile</h2>
            <h3>${escapeHtml(resume.profileTitle)}</h3>
            <p>${escapeHtml(resume.profile)}</p>
          </section>`
        : ""
    }

    ${
      resume.showProductLeadership !== false && resume.productLeadership?.length
        ? `<section class="pdf-section">
            <h2>Product Leadership</h2>
            <ul class="pdf-two-column-list">
              ${resume.productLeadership.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
            </ul>
          </section>`
        : ""
    }

    <section class="pdf-section">
      <h2>Selected Impact</h2>
      <div class="pdf-impact-grid">
        ${resume.accomplishments
          .map(
            (item) => `
              <article>
                <strong>${escapeHtml(item.metric)}</strong>
                <span>${escapeHtml(item.title)}</span>
                <p>${escapeHtml(item.description)}</p>
              </article>
            `,
          )
          .join("")}
      </div>
    </section>

    <section class="pdf-section pdf-main-grid">
      <aside>
        <h2>Skills</h2>
        ${resume.skills
          .map(
            (group) => `
              <div class="pdf-skill-group">
                <h3>${escapeHtml(group.group)}</h3>
                <p>${escapeHtml(group.items.join(", "))}</p>
              </div>
            `,
          )
          .join("")}

        <h2>Education</h2>
        ${resume.education
          .map(
            (school) => `
              <div class="pdf-education">
                <h3>${escapeHtml(school.school)}</h3>
                ${school.details.map((detail) => `<p>${escapeHtml(detail)}</p>`).join("")}
              </div>
            `,
          )
          .join("")}
      </aside>

      <div>
        <h2>Experience</h2>
        <div class="pdf-experience-list">
          ${resume.experience
            .map(
              (job) => `
                <article>
                  <div>
                    <h3>${escapeHtml(job.role)} <span>${escapeHtml(job.company)}</span></h3>
                    <p>${escapeHtml(job.dates)}</p>
                  </div>
                  <ul>${job.bullets.map((bullet) => `<li>${escapeHtml(bullet)}</li>`).join("")}</ul>
                </article>
              `,
            )
            .join("")}
        </div>
        <div class="pdf-early-career">
          ${resume.earlyCareer
            .map((item) => `<p><strong>${escapeHtml(item.company)}</strong> ${escapeHtml(item.details)}</p>`)
            .join("")}
        </div>
      </div>
    </section>
  </section>
`;

const homeMetrics = [
  ["Based", "Coatesville, PA"],
  ["Focus", "Creative Ops + Tech"],
  ["Experience", "18+ years"],
  ["Open to", "Director / Manager"],
];

const impactMetricOrder = ["$23M", "23%", "1 day to 5 min", "99.9%", "57+", "Top 3"];
const impactMetrics = impactMetricOrder
  .map((metric) => activeResume.accomplishments.find((item) => item.metric === metric))
  .filter(Boolean);

const aboutCards = [
  [
    "Streamline creative workflows from intake to delivery.",
    "I identify bottlenecks, reduce unnecessary handoffs, and create processes that help work move predictably through the organization.",
  ],
  [
    "Design operational systems that scale with the business.",
    "From Workfront implementations and automation programs to reporting frameworks and governance models, I create solutions that grow with the team.",
  ],
  [
    "Align teams, stakeholders, and technology.",
    "Strong operations isn't just about tools. It's about creating shared visibility, clear expectations, and confidence across creative, marketing, and business teams.",
  ],
];

const focusAreas = [
  "Creative Operations Leadership",
  "Workflow Design & Optimization",
  "Creative Technology Strategy",
  "Resource & Capacity Planning",
  "Process Governance",
  "Automation & AI Enablement",
  "Studio Operations",
  "Cross-Functional Team Leadership",
];

const workCards = projectGroups.slice(0, 6);

const renderHome = () => `
  ${renderHeader()}
  <main class="syndicate-home">
    <section class="syndicate-hero">
      <div class="hero-copy">
        <p class="status-pill">Open to Director / Manager roles · Coatesville, PA & remote</p>
        <h1 id="resume-title">I help creative organizations scale <span>without losing quality, clarity, or momentum.</span></h1>
        <p class="hero-statement">
          I'm Brian Flieck, a creative operations and technology leader who helps creative teams work smarter at scale.
          My focus is building the processes, workflows, systems, and team structures that reduce friction, improve
          visibility, and help great creative work move faster. Over the last 18 years I've led studio operations,
          creative services teams, workflow transformation initiatives, and automation programs across enterprise organizations.
        </p>
        <div class="hero-actions">
          <a class="button" href="mailto:brianflieck@gmail.com">Start a conversation</a>
          <a class="button ghost" href="#work">See selected work</a>
        </div>
      </div>
    </section>

    <section class="quick-facts" aria-label="Profile facts">
      ${homeMetrics.map(([label, value]) => `<article><p>${label}</p><strong>${value}</strong></article>`).join("")}
    </section>

    ${shouldShowProfile(activeResume) ? `<section class="content-band" id="about">
      <p class="section-kicker">About</p>
      <h2>How I help creative organizations perform at scale.</h2>
      <p class="section-lede">
        My role sits at the intersection of people, process, and technology. Sometimes that means redesigning workflows.
        Sometimes it means implementing new systems. Sometimes it means helping teams align around a better way of working.
        The goal is always the same: create an environment where creative teams can focus on creative work.
      </p>
      <div class="about-grid">
        ${aboutCards
          .map(
            ([title, copy]) => `
              <article>
                <h3>${title}</h3>
                <p>${copy}</p>
              </article>
            `,
          )
          .join("")}
      </div>
    </section>` : ""}

    ${activeResume.showAccomplishments !== false ? `<section class="content-band" id="impact">
      <p class="section-kicker">Impact</p>
      <h2>Results driven through process, workflow, and operational transformation.</h2>
      <p class="section-lede">Selected numbers from the systems and teams I've led. Details and references available on request.</p>
      <div class="metric-grid">
        ${impactMetricOrder.map((metric) => activeResume.accomplishments.find((item) => item.metric === metric && item.show !== false)).filter(Boolean)
          .map(
            (item) => `
              <article>
                <strong>${escapeHtml(item.metric)}</strong>
                <h3>${escapeHtml(item.title)}</h3>
                <p>${escapeHtml(item.description)}</p>
              </article>
            `,
          )
          .join("")}
      </div>
    </section>` : ""}

    ${activeResume.showExperience !== false ? `<section class="content-band experience-band" id="experience">
      <p class="section-kicker">Experience</p>
      <h2>Leadership experience across creative operations, studio management, and workflow transformation.</h2>
      <div class="experience-layout ${activeResume.showSkills === false ? "without-focus" : ""}">
        ${activeResume.showSkills !== false ? `<aside>
          <h3>Core Focus Areas</h3>
          <div class="tag-cloud">
            ${activeResume.skills.flatMap((group) => group.items).map((item) => `<span>${escapeHtml(item)}</span>`).join("")}
          </div>
        </aside>` : ""}
        <div class="timeline-cards">
          ${activeResume.experience
            .map(
              (job) => `
                <article>
                  <div>
                    <h3>${escapeHtml(job.role)} <span>· ${escapeHtml(job.company)}</span></h3>
                    <p>${escapeHtml(job.dates).toUpperCase()}</p>
                  </div>
                  <ul>${job.bullets.slice(0, 3).map((bullet) => `<li>${escapeHtml(bullet)}</li>`).join("")}</ul>
                </article>
              `,
            )
            .join("")}
          <p class="history-note">Full work history available on request — <a href="#contact">get in touch</a>.</p>
        </div>
      </div>
    </section>` : ""}

    <section class="content-band" id="work">
      <p class="section-kicker">Selected Work</p>
      <h2>Workflow transformations and operational solutions.</h2>
      <p class="section-lede">Selected work migrated from the previous portfolio, reframed around creative technology and workflow systems.</p>
      <div class="work-matrix">
        ${workCards
          .map(
            (project) => `
              <a href="#project/${project.slug}">
                <p>${escapeHtml(project.category)}</p>
                <h3>${escapeHtml(project.title)}</h3>
                <span>${escapeHtml(project.summary)}</span>
              </a>
            `,
          )
          .join("")}
      </div>
    </section>

    <section class="content-band contact-band" id="contact">
      <div>
        <p class="section-kicker">Contact</p>
        <h2>If you're looking to improve how creative work gets planned, produced, and delivered, I'd love to talk.</h2>
        <p class="section-lede">I partner with organizations that want better visibility, stronger processes, and more efficient creative operations without sacrificing creative quality.</p>
        <div class="hero-actions">
          <a class="button" href="mailto:brianflieck@gmail.com">Email Brian</a>
          <a class="button ghost" href="#resume-print">Print resume (PDF)</a>
          <a class="button ghost" href="${resumeTextUrl}" download>Download resume (TXT)</a>
        </div>
      </div>
      <dl class="contact-card">
        <div><dt>Email</dt><dd>brianflieck@gmail.com</dd></div>
        <div><dt>LinkedIn</dt><dd>/in/brianflieck</dd></div>
        <div><dt>Location</dt><dd>Coatesville, PA</dd></div>
        <div><dt>Availability</dt><dd>Open</dd></div>
      </dl>
    </section>
  </main>
  <footer class="site-footer">
    <span>© 2026 Brian Flieck</span>
    <span>Creative Operations & Technology · Coatesville, PA</span>
  </footer>
`;

const renderResumeHome = () => `
  ${renderHeader()}
  <main class="public-resume">
    ${renderResumeDocument(activeResume)}
    <section class="resume-projects" id="work">
      <p class="section-kicker">Selected work</p>
      <h2>Workflow transformations and operational solutions</h2>
      <div class="work-matrix">
        ${workCards.map((project) => `<a href="#project/${project.slug}"><p>${escapeHtml(project.category)}</p><h3>${escapeHtml(project.title)}</h3><span>${escapeHtml(project.summary)}</span></a>`).join("")}
      </div>
    </section>
    <section class="resume-contact" id="contact">
      <p class="section-kicker">Contact</p>
      <h2>Let’s improve how creative work gets planned, produced, and delivered.</h2>
      <div class="hero-actions"><a class="button" href="mailto:brianflieck@gmail.com">Email Brian</a><a class="button ghost" href="#resume-print">Print resume</a><a class="button ghost" href="${resumeTextUrl}" download>Download TXT</a></div>
    </section>
  </main>
  <footer class="site-footer"><span>© 2026 Brian Flieck</span><span>Creative Operations & Technology · Coatesville, PA</span></footer>
`;

const projectCards = projectGroups
  .map(
    (project) => `
      <article class="project-card">
        ${
          project.video
            ? `<iframe class="project-video" src="${project.video}" title="${escapeHtml(project.title)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe>`
            : `<a class="project-card-link" href="#project/${project.slug}" aria-label="Open ${escapeHtml(project.title)}">
                ${project.image ? `<img src="${project.image}" alt="" loading="lazy">` : ""}
              </a>`
        }
        <div>
          <p class="date">${escapeHtml(project.category)}</p>
          <h3>${escapeHtml(project.title)}</h3>
          <p>${escapeHtml(project.summary)}</p>
        </div>
        <a class="project-open" href="#project/${project.slug}">Open Project</a>
      </article>
    `,
  )
  .join("");

const renderProject = (project) => `
  ${renderHeader()}
  <main>
    <section class="project-detail">
      <a class="back-link" href="#work">Back to Portfolio</a>
      <div class="detail-heading">
        <p class="date">${escapeHtml(project.category)}</p>
        <h1>${escapeHtml(project.title)}</h1>
        <p>${escapeHtml(project.summary)}</p>
      </div>
      ${
        project.videos?.length
          ? `<div class="detail-videos">
              ${project.videos
                .map(
                  (video) => `
                    <figure class="detail-video-frame ${video.className ?? ""}">
                      <iframe src="${video.src}" title="${escapeHtml(video.title)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>
                      <figcaption>${escapeHtml(video.title)}</figcaption>
                    </figure>
                  `,
                )
                .join("")}
            </div>`
          : project.video
            ? `<iframe class="detail-video" src="${project.video}" title="${escapeHtml(project.title)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`
            : ""
      }
      ${
        project.images?.length
          ? `<div class="detail-gallery">
              ${project.images.map((image) => `<img src="${image}" alt="" loading="lazy">`).join("")}
            </div>`
          : project.video
            ? ""
            : `<div class="detail-empty">
              <p>This project was migrated from the previous portfolio. More project media can be added here as assets are recovered.</p>
            </div>`
      }
    </section>
  </main>
`;

const renderPdfResumeDocument = (resume, reviewMode = false) => {
  return `
    <article class="reference-resume" aria-labelledby="pdf-resume-title">
      <header class="reference-resume-header">
        <h1 id="pdf-resume-title">${escapeHtml(resume.name.first)} ${escapeHtml(resume.name.last)}</h1>
        <p class="reference-title"${reviewMode ? reviewAttributes("title") : ""}>${escapeHtml(reviewMode ? reviewValue("title", resume.title) : resume.title)}</p>
        <p class="reference-contact">${resume.contact.map((item) => escapeHtml(item)).join(" <span>|</span> ")}</p>
      </header>
      ${shouldShowProfile(resume) ? `<section class="reference-section">
        <h2>Professional Summary</h2>
        <p${reviewMode ? reviewAttributes(shouldShowProfile(resume) ? "profile" : "headline") : ""}>${escapeHtml(reviewMode ? reviewValue(shouldShowProfile(resume) ? "profile" : "headline", shouldShowProfile(resume) ? resume.profile : resume.headline) : (shouldShowProfile(resume) ? resume.profile : resume.headline))}</p>
      </section>` : ""}
      ${resume.showProductLeadership !== false && resume.productLeadership?.length ? `<section class="reference-section reference-leadership"><h2>Product Leadership</h2><ul>${resume.productLeadership.map((item, index) => `<li${reviewMode ? reviewAttributes(`productLeadership.${index}`) : ""}>${escapeHtml(reviewMode ? reviewValue(`productLeadership.${index}`, item) : item)}</li>`).join("")}</ul></section>` : ""}
      ${resume.showSkills !== false ? `<section class="reference-section">
        <h2>Core Expertise</h2>
        <p class="reference-expertise">${resume.skills.flatMap((group, groupIndex) => group.items.map((item, itemIndex) => `<span${reviewMode ? reviewAttributes(`skills.${groupIndex}.items.${itemIndex}`) : ""}>${escapeHtml(reviewMode ? reviewValue(`skills.${groupIndex}.items.${itemIndex}`, item) : item)}</span>`)).join(" <b>•</b> ")}</p>
      </section>` : ""}
      ${resume.showAccomplishments !== false ? `<section class="reference-section reference-accomplishments">
        <h2>Selected Accomplishments</h2>
        <div class="reference-accomplishment-list">
          ${resume.accomplishments.map((item, index) => item.show === false ? "" : `
            <article>
              <strong${reviewMode ? reviewAttributes(`accomplishments.${index}.metric`) : ""}>${escapeHtml(reviewMode ? reviewValue(`accomplishments.${index}.metric`, item.metric) : item.metric)}</strong>
              <p><b${reviewMode ? reviewAttributes(`accomplishments.${index}.title`) : ""}>${escapeHtml(reviewMode ? reviewValue(`accomplishments.${index}.title`, item.title) : item.title)}.</b> <span${reviewMode ? reviewAttributes(`accomplishments.${index}.description`) : ""}>${escapeHtml(reviewMode ? reviewValue(`accomplishments.${index}.description`, item.description) : item.description)}</span></p>
            </article>`).join("")}
        </div>
      </section>` : ""}
      ${resume.showExperience !== false || resume.showEarlyCareer !== false ? `<section class="reference-section reference-experience">
        <h2>Professional Experience</h2>
        ${resume.showExperience !== false ? resume.experience.map((job, jobIndex) => `
          <article class="reference-job">
            <div class="reference-job-heading">
              <div><h3>${escapeHtml(job.company)}</h3><h4${reviewMode ? reviewAttributes(`experience.${jobIndex}.role`) : ""}>${escapeHtml(reviewMode ? reviewValue(`experience.${jobIndex}.role`, job.role) : job.role)}</h4></div>
              <p>${escapeHtml(job.dates)}</p>
            </div>
            <ul>${job.bullets.map((bullet, bulletIndex) => `<li${reviewMode ? reviewAttributes(`experience.${jobIndex}.bullets.${bulletIndex}`) : ""}>${escapeHtml(reviewMode ? reviewValue(`experience.${jobIndex}.bullets.${bulletIndex}`, bullet) : bullet)}</li>`).join("")}</ul>
          </article>`).join("") : ""}
        ${resume.showEarlyCareer !== false ? resume.earlyCareer.map((item) => {
          const [role, dates] = item.details.split(/,\s*(?=\d{4})/);
          return `<article class="reference-job reference-early-job"><div class="reference-job-heading"><div><h3>${escapeHtml(item.company)}</h3><h4>${escapeHtml(role)}</h4></div><p>${escapeHtml(dates || "")}</p></div></article>`;
        }).join("") : ""}
      </section>` : ""}
      ${reviewMode && jobAnalysis?.changes?.length ? `<div class="ai-review-bubble" hidden></div>` : ""}
    </article>`;
};

const renderPrintResume = () => `
  <main class="print-shell">
    <div class="print-actions">
      <a class="button ghost" href="#/">Back to portfolio</a>
      <button class="button" data-action="print-resume" type="button">Print / Save PDF</button>
      <button class="button ghost" data-action="download-txt" type="button">Download TXT</button>
    </div>
    ${renderPdfResumeDocument(tailoredResumeDraft || activeResume)}
  </main>
`;

const getPathValue = (target, path) => path.split(".").reduce((value, part) => value?.[part], target);

const suggestionLabel = (path, resume) => {
  const parts = path.split(".");
  const labels = { title: "Core · Title", headline: "Core · Headline", profileTitle: "Profile · Title", profile: "Profile · Copy" };
  if (labels[path]) return labels[path];
  if (parts[0] === "productLeadership") return `Product Leadership · Bullet ${Number(parts[1]) + 1}`;
  if (parts[0] === "accomplishments") return `Accomplishments · ${resume.accomplishments?.[parts[1]]?.title || `Item ${Number(parts[1]) + 1}`} · ${parts[2]}`;
  if (parts[0] === "experience") {
    const job = resume.experience?.[parts[1]];
    const suffix = parts[2] === "bullets" ? `Bullet ${Number(parts[3]) + 1}` : parts[2];
    return `Experience · ${job?.role || job?.company || `Role ${Number(parts[1]) + 1}`} · ${suffix}`;
  }
  if (parts[0] === "skills") {
    const group = resume.skills?.[parts[1]];
    const suffix = parts[2] === "items" ? `Item ${Number(parts[3]) + 1}` : parts[2];
    return `Skills · ${group?.group || `Group ${Number(parts[1]) + 1}`} · ${suffix}`;
  }
  return path;
};

const collectEvidenceGatedChanges = (resume, edits) => edits.map((edit, index) => ({
  id: `change-${index}`,
  path: edit.resumePath,
  before: edit.originalText,
  after: edit.suggestedText,
  label: suggestionLabel(edit.resumePath, resume),
  ...edit,
}));

const evidenceLabel = (status) => ({
  DIRECTLY_SUPPORTED: "Directly supported",
  SUPPORTED_BY_CROSS_RESUME_EVIDENCE: "Supported elsewhere in resume",
  NEEDS_BRIAN_CONFIRMATION: "Needs your confirmation",
  UNSUPPORTED: "Unsupported",
}[status] || status);

const editTypeLabel = (type) => type.replaceAll("_", " ");

const renderSuggestionValue = (value, emptyLabel) => value === undefined ? `<em>${emptyLabel}</em>` : escapeHtml(String(value));

const recommendationTone = (recommendation) => recommendation === "SKIP" ? "skip" : recommendation.includes("STRETCH") || recommendation.includes("LOW-PRIORITY") ? "stretch" : "apply";

const formatSalary = (job) => {
  if (job.salaryText) return job.salaryText;
  if (job.salaryMin !== null || job.salaryMax !== null) {
    const money = (value) => value === null ? null : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
    return [money(job.salaryMin), money(job.salaryMax)].filter(Boolean).join(" – ");
  }
  return "Compensation not listed.";
};

const getJobHistory = () => {
  try { return JSON.parse(window.localStorage.getItem(jobHistoryKey) || "[]"); } catch { return []; }
};

const saveJobHistory = (fit, tailored = false) => {
  const history = getJobHistory().filter((item) => item.url !== fit.url);
  history.unshift({ url: fit.url, date: new Date().toISOString(), company: fit.analysis.job.company, title: fit.analysis.job.title, score: fit.score, recommendation: fit.recommendation, atsScore: fit.analysis.onPaperMatch, realFit: fit.analysis.transferableFit, potentialScore: fit.analysis.potentialTailoredMatchMax, tailored });
  window.localStorage.setItem(jobHistoryKey, JSON.stringify(history.slice(0, 20)));
};

const renderRequirementDetails = (title, items, className = "") => `
  <details class="fit-detail ${className}"><summary>${escapeHtml(title)} <span>${items.length}</span></summary>
    ${items.length ? `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : `<p>None identified.</p>`}
  </details>`;

const renderHardRequirements = (items) => `
  <details class="fit-detail dealbreakers"><summary>Hard Requirements <span>${items.length}</span></summary>
    ${items.length ? `<div class="score-breakdown">${items.map((item) => `<article><div><strong>${escapeHtml(item.requirement)}</strong><span>${escapeHtml(item.status)}${item.fatal ? " · FATAL" : ""}</span></div><p>${escapeHtml(item.evidence)}</p></article>`).join("")}</div>` : `<p>None identified.</p>`}
  </details>`;

const renderGaps = (items) => `
  <details class="fit-detail missing"><summary>Top Gaps <span>${items.length}</span></summary>
    <div class="score-breakdown">${items.map((item) => `<article><div><strong>${escapeHtml(item.requirement)}</strong><span>${escapeHtml(item.type)} · ${escapeHtml(item.severity)}</span></div><p>${escapeHtml(item.whyItMatters)}</p><p>Tailoring ${item.tailoringCanImprove ? "can improve how this is presented" : "cannot resolve the underlying gap"}.</p></article>`).join("")}</div>
  </details>`;

const renderInterviewTest = (items) => `
  <details class="fit-detail"><summary>Interview Test <span>${items.length}</span></summary>
    <div class="score-breakdown">${items.map((item) => `<article><div><strong>${escapeHtml(item.question)}</strong><span>${item.defensible ? "DEFENSIBLE" : "WEAK EVIDENCE"}</span></div><p>${escapeHtml(item.explanation)}</p></article>`).join("")}</div>
  </details>`;

const renderJobFitAnalysis = () => {
  if (!jobFit) return "";
  const { analysis, score, recommendation } = jobFit;
  const job = analysis.job;
  return `<section class="job-fit-dashboard" aria-labelledby="fit-title">
    <header class="fit-job-header">
      <div><p class="section-kicker">Phase 1 · Should I apply?</p><h2 id="fit-title">${escapeHtml(job.title || "Role not identified")}</h2><p>${escapeHtml(job.company || "Company not identified")} · ${escapeHtml(job.location || "Location not listed")} · ${escapeHtml(job.workArrangement || "Arrangement not listed")}</p></div>
      <div class="fit-compensation"><small>Compensation</small><strong>${escapeHtml(formatSalary(job))}</strong>${job.bonus ? `<span>Bonus: ${escapeHtml(job.bonus)}</span>` : ""}${job.equity ? `<span>Equity: ${escapeHtml(job.equity)}</span>` : ""}</div>
    </header>
    <div class="fit-perspectives fit-primary-perspectives">
      <article><span>Resume Match</span><strong>${analysis.onPaperMatch}%</strong></article>
      <article><span>Real Fit</span><strong>${analysis.transferableFit}%</strong></article>
    </div>
    <div class="fit-score-hero ${recommendationTone(recommendation)}"><p>Final Opportunity Score</p><strong>${score}<span>/100</span></strong><h3>${recommendation}</h3></div>
    <p class="fit-summary">${escapeHtml(analysis.oneSentenceVerdict)}</p>
    <div class="fit-perspectives">
      <article><span>On-Paper Match</span><strong>${analysis.onPaperMatch}%</strong></article>
      <article><span>Actual Transferable Fit</span><strong>${analysis.transferableFit}%</strong></article>
      <article><span>Interview Defensibility</span><strong>${analysis.interviewDefensibility}%</strong></article>
      <article><span>Career Upside</span><strong>${analysis.careerUpside}%</strong></article>
    </div>
    <div class="fit-verdict-grid">
      <article><small>Critical Distinction</small><p>${escapeHtml(analysis.criticalDistinction)}</p></article>
      <article><small>ATS Risk</small><p><strong>${escapeHtml(analysis.atsRisk)}</strong> · ${escapeHtml(analysis.atsExplanation)}</p></article>
      <article><small>Final Decision</small><p>${escapeHtml(analysis.finalExplanation)}</p></article>
      <article class="fit-potential"><small>Tailoring Potential · ${escapeHtml(analysis.tailoringPotential)}</small><strong>${analysis.potentialTailoredMatchMin}–${analysis.potentialTailoredMatchMax}%</strong><p>Potential truthful on-paper match after tailoring; underlying experience does not change.</p></article>
    </div>
    <div class="fit-details">
      ${renderRequirementDetails("Top Matches", analysis.topMatches, "matched")}
      ${renderGaps(analysis.gaps)}
      ${renderHardRequirements(analysis.hardRequirements)}
      ${renderInterviewTest(analysis.interviewTest)}
      <details class="fit-detail"><summary>Compensation / Level Sanity Check</summary><p>${escapeHtml(job.levelSanityCheck)}</p>${job.compensationNotes ? `<p>${escapeHtml(job.compensationNotes)}</p>` : ""}</details>
    </div>
    <div class="fit-actions"><button class="button" data-action="tailor-resume" type="button">Tailor My Resume</button><button class="button ghost" data-action="skip-job" type="button">Skip This Job</button></div>
    <p class="fit-status" role="status" aria-live="polite"></p>
  </section>`;
};

const renderJobHistory = () => {
  const history = getJobHistory();
  if (!history.length) return "";
  return `<details class="job-history"><summary>Recent job analyses (${history.length})</summary><div>${history.slice(0, 8).map((item) => `<article><div><strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.company)}</span></div><div><b>${item.score}</b><span>${escapeHtml(item.recommendation)}</span></div></article>`).join("")}</div></details>`;
};

const renderJobSuggestions = () => {
  if (!jobAnalysis?.result) return "";
  const changes = jobAnalysis.changes || [];
  return `
    <div class="job-analysis-results">
      <h3>AI Review · ${changes.length} evidence-gated ${changes.length === 1 ? "change" : "changes"}</h3>
      <p>${escapeHtml(jobAnalysis.result.tailoringSummary)}</p>
      <ul class="keyword-list">${jobAnalysis.result.keywords.map((keyword) => `<li>${escapeHtml(keyword)}</li>`).join("")}</ul>
      <p class="job-analysis-note">Proposals are highlighted inline in the resume preview. Select a highlight to compare, accept, reject, or edit it.</p>
      <div class="suggestion-list">
        ${changes.length ? changes.map((change) => `
          <article class="suggestion-card">
            <div class="suggestion-card-header">
              <div>
                <small>Where this updates</small>
                <strong>${escapeHtml(change.label)}</strong>
                <span class="evidence-badges"><b class="evidence-badge ${change.riskLevel.toLowerCase()}">${escapeHtml(change.editType === "NEEDS_BRIAN_CONFIRMATION" ? "NEEDS YOUR CONFIRMATION" : editTypeLabel(change.editType))}</b><b>Evidence: ${escapeHtml(evidenceLabel(change.evidenceStatus))}</b></span>
              </div>
              <label class="suggestion-toggle">
                <input type="checkbox" name="job-suggestion" value="${change.id}">
                <span>Include this change</span>
              </label>
            </div>
            <div class="suggestion-content">
              <span class="suggestion-comparison">
                <span><small>Remove / Current</small>${renderSuggestionValue(change.before, "Nothing currently here")}</span>
                <span><small>Add / Suggested</small>${renderSuggestionValue(change.after, "Remove this content")}</span>
              </span>
              <p class="suggestion-evidence">${escapeHtml(change.evidenceReason)} · Target: ${escapeHtml(change.targetRequirement)} · Expected impact: ${escapeHtml(change.expectedImpact)}</p>
            </div>
          </article>`).join("") : `<p class="no-suggestions">The analysis found relevant keywords, but it did not recommend changing the résumé wording.</p>`}
      </div>
      ${jobAnalysis.result.unresolvedGaps.length ? `<div class="unresolved-gaps"><h4>Unresolved Gaps</h4><ul>${jobAnalysis.result.unresolvedGaps.map((gap) => `<li>${escapeHtml(gap)}</li>`).join("")}</ul></div>` : ""}
      ${jobAnalysis.result.doNotAdd.length ? `<details class="do-not-add"><summary>Do Not Add (${jobAnalysis.result.doNotAdd.length})</summary><ul>${jobAnalysis.result.doNotAdd.map((item) => `<li><strong>${escapeHtml(item.claim)}</strong><span>${escapeHtml(item.reason)}</span></li>`).join("")}</ul></details>` : ""}
      <p class="job-analysis-note"><strong>Expected Resume Match:</strong> ${jobAnalysis.result.currentResumeMatch}% now · ${jobAnalysis.result.estimatedTailoredMatchMin}–${jobAnalysis.result.estimatedTailoredMatchMax}% after truthful tailoring.</p>
      <p class="job-analysis-note">${escapeHtml(jobAnalysis.result.finalTailoringPrinciple)}</p>
      <p class="job-analysis-note">Your master resume and browser draft remain unchanged until you accept a proposal. Publishing is still a separate action.</p>
    </div>`;
};

const renderResumeEditor = () => `
  ${renderHeader()}
  <main class="resume-editor-shell">
    <section class="editor-toolbar">
      <div>
        <p class="name-kicker">Resume Publisher</p>
        <h1><span>Edit</span><span>Resume</span></h1>
        <p class="hero-statement">Make changes, preview the site version, create a PDF from the print view, then publish when Netlify secrets are configured.</p>
      </div>
      <div class="editor-actions">
        <button class="button" data-action="save-draft" type="button">Save Draft</button>
        <button class="button ghost" data-action="restore-published" type="button">Restore Published Resume</button>
        <a class="button ghost" href="#resume-print">Print View</a>
        <button class="button ghost" data-action="download-txt" type="button">Download TXT</button>
        <button class="button ghost" data-action="download-json" type="button">Download JSON</button>
        <button class="button ghost" data-action="publish" type="button">Publish</button>
      </div>
    </section>

    <section class="job-tailor" aria-labelledby="job-tailor-title">
      <div>
        <p class="section-kicker">Resume Fixer</p>
        <h2 id="job-tailor-title">Should you apply?</h2>
        <p>Paste a job-posting URL for a skeptical, evidence-based fit analysis. Your resume will not be changed unless you explicitly continue to Phase 2.</p>
      </div>
      <div class="job-tailor-controls">
        <label for="job-url">Job posting URL</label>
        <div>
          <input id="job-url" type="url" placeholder="https://company.com/jobs/..." value="${escapeHtml(jobAnalysis?.url || "")}">
          <button class="button" data-action="analyze-job" type="button">Analyze Job Fit</button>
        </div>
        <p class="job-analysis-status" role="status" aria-live="polite"></p>
      </div>
      ${renderJobHistory()}
    </section>

    ${renderJobFitAnalysis()}
    ${renderJobSuggestions()}

    <section class="editor-grid">
      <form class="editor-panel editor-resume" id="resume-form">
        <fieldset class="editor-resume-core">
          <legend>Header</legend>
          <div class="editor-resume-hero">
            <div>
              <label>Professional Title <input name="title" value="${escapeHtml(activeResume.title)}"></label>
              <div class="editor-name-fields">
                <label>First Name <input name="name.first" value="${escapeHtml(activeResume.name.first)}"></label>
                <label>Last Name <input name="name.last" value="${escapeHtml(activeResume.name.last)}"></label>
              </div>
              <label>Alternate Summary <textarea name="headline" rows="5">${escapeHtml(activeResume.headline)}</textarea></label>
            </div>
            <label class="editor-contact-field">Contact Lines <textarea name="contact" rows="8">${escapeHtml(toLines(activeResume.contact))}</textarea></label>
          </div>
        </fieldset>

        <fieldset class="editor-resume-profile">
          <legend>Professional Summary</legend>
          <label class="section-visibility"><input name="showProfile" type="checkbox" value="true" ${activeResume.showProfile !== false ? "checked" : ""}><span>Show in resume</span></label>
          <label>Summary Heading / Internal Label <textarea name="profileTitle" rows="2">${escapeHtml(activeResume.profileTitle)}</textarea></label>
          <label>Summary <textarea name="profile" rows="6">${escapeHtml(activeResume.profile)}</textarea></label>
        </fieldset>

        <fieldset class="editor-resume-leadership">
          <legend>Supporting Content · Product Leadership</legend>
          <label class="section-visibility"><input name="showProductLeadership" type="checkbox" value="true" ${activeResume.showProductLeadership !== false ? "checked" : ""}><span>Show in resume</span></label>
          <label>Bullets <textarea name="productLeadership" rows="7">${escapeHtml(toLines(activeResume.productLeadership ?? []))}</textarea></label>
        </fieldset>

        <fieldset class="editor-resume-impact">
          <legend>Selected Accomplishments</legend>
          <label class="section-visibility"><input name="showAccomplishments" type="checkbox" value="true" ${activeResume.showAccomplishments !== false ? "checked" : ""}><span>Show in resume</span></label>
          ${activeResume.accomplishments
            .map(
              (item, index) => `
                <div class="editor-card">
                  <label class="section-visibility metric-visibility"><input name="accomplishments.${index}.show" type="checkbox" value="true" ${item.show !== false ? "checked" : ""}><span>Show this metric</span></label>
                  <label>Metric <input name="accomplishments.${index}.metric" value="${escapeHtml(item.metric)}"></label>
                  <label>Title <input name="accomplishments.${index}.title" value="${escapeHtml(item.title)}"></label>
                  <label>Description <textarea name="accomplishments.${index}.description" rows="3">${escapeHtml(item.description)}</textarea></label>
                </div>
              `,
            )
            .join("")}
        </fieldset>

        <fieldset class="editor-resume-experience">
          <legend>Professional Experience</legend>
          <label class="section-visibility"><input name="showExperience" type="checkbox" value="true" ${activeResume.showExperience !== false ? "checked" : ""}><span>Show in resume</span></label>
          ${activeResume.experience
            .map(
              (job, index) => `
                <div class="editor-card">
                  <label>Company <input name="experience.${index}.company" value="${escapeHtml(job.company)}"></label>
                  <label>Role <input name="experience.${index}.role" value="${escapeHtml(job.role)}"></label>
                  <label>Dates <input name="experience.${index}.dates" value="${escapeHtml(job.dates)}"></label>
                  <label>Bullets <textarea name="experience.${index}.bullets" rows="6">${escapeHtml(toLines(job.bullets))}</textarea></label>
                </div>
              `,
            )
            .join("")}
        </fieldset>

        <fieldset class="editor-resume-early-career">
          <legend>Early Career</legend>
          <label class="section-visibility"><input name="showEarlyCareer" type="checkbox" value="true" ${activeResume.showEarlyCareer !== false ? "checked" : ""}><span>Show in resume</span></label>
          ${activeResume.earlyCareer.map((item, index) => `<div class="editor-card"><label>Company <input name="earlyCareer.${index}.company" value="${escapeHtml(item.company)}"></label><label>Role and Dates <input name="earlyCareer.${index}.details" value="${escapeHtml(item.details)}"></label></div>`).join("")}
        </fieldset>

        <fieldset class="editor-resume-skills">
          <legend>Core Expertise</legend>
          <label class="section-visibility"><input name="showSkills" type="checkbox" value="true" ${activeResume.showSkills !== false ? "checked" : ""}><span>Show in resume</span></label>
          ${activeResume.skills
            .map(
              (group, index) => `
                <div class="editor-card">
                  <label>Group <input name="skills.${index}.group" value="${escapeHtml(group.group)}"></label>
                  <label>Items <textarea name="skills.${index}.items" rows="5">${escapeHtml(toLines(group.items))}</textarea></label>
                </div>
              `,
            )
            .join("")}
        </fieldset>
      </form>

      <aside class="editor-preview" aria-label="Resume preview">
        <div class="editor-preview-heading">
          <p class="section-kicker">Resume Preview</p>
        </div>
        ${jobAnalysis?.changes?.length ? `<div class="ai-review-mode-banner"><strong>AI Review mode</strong><span>${jobAnalysis.changes.length} unreviewed changes · select highlighted text to review</span></div>` : ""}
        ${tailoredResumeDraft ? `<div class="tailored-draft-banner"><strong>Job-specific tailored resume</strong><span>The master resume remains unchanged.</span><button type="button" data-action="clear-tailored">Return to Master</button></div>` : ""}
        ${renderPdfResumeDocument(tailoredResumeDraft || activeResume, Boolean(jobAnalysis?.changes?.length))}
      </aside>
    </section>

    <p class="publish-status" role="status" aria-live="polite"></p>
  </main>
`;

const setPathValue = (target, path, value) => {
  const parts = path.split(".");
  const last = parts.pop();
  const parent = parts.reduce((obj, part) => obj[part], target);
  if (path.startsWith("show") || last === "show") {
    parent[last] = value === "true";
    return;
  }

  parent[last] =
    last === "bullets" || last === "items" || path === "contact" || path === "productLeadership"
      ? fromLines(value)
      : value.trim();
};

const syncResumeFromForm = () => {
  const form = document.querySelector("#resume-form");
  if (!form) return;

  const nextResume = structuredClone(activeResume);
  ["showProfile", "showSkills", "showAccomplishments", "showExperience", "showEarlyCareer", "showProductLeadership"].forEach((key) => { nextResume[key] = false; });
  nextResume.accomplishments.forEach((item) => { item.show = false; });
  new FormData(form).forEach((value, key) => setPathValue(nextResume, key, value));
  activeResume = nextResume;
};

const publishResume = async () => {
  syncResumeFromForm();
  saveDraft();

  const publishKey = window.prompt("Enter the resume publish key from Netlify.");
  if (!publishKey) return;

  const status = document.querySelector(".publish-status");
  status.textContent = "Publishing resume data...";

  try {
    const response = await fetch("/.netlify/functions/publish-resume", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-publish-key": publishKey,
      },
      body: JSON.stringify({ resume: activeResume }),
    });

    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Publish failed");
    status.textContent = "Published. Netlify will rebuild the site from the GitHub commit.";
  } catch (error) {
    status.textContent = `Publish failed: ${error.message}`;
  }
};

const downloadResumeJson = () => {
  syncResumeFromForm();
  saveDraft();
  const exportResume = tailoredResumeDraft || activeResume;
  const blob = new Blob([JSON.stringify(exportResume, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "resumeData.json";
  link.click();
  URL.revokeObjectURL(link.href);
};

const downloadResumeText = () => {
  syncResumeFromForm();
  saveDraft();

  const blob = new Blob([formatResumeText(tailoredResumeDraft || activeResume)], { type: "text/plain" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "Brian Flieck Resume.txt";
  link.click();
  URL.revokeObjectURL(link.href);
};

const restorePublishedResume = () => {
  const confirmed = window.confirm("Restore the last published resume? This will replace the draft saved in this browser. Your published site will not change until you click Publish.");
  if (!confirmed) return;
  window.localStorage.removeItem(localResumeKey);
  activeResume = structuredClone(resumeData);
  jobAnalysis = null;
  jobFit = null;
  tailoredResumeDraft = null;
  saveTailoredDraft();
  document.querySelector("#app").innerHTML = renderResumeEditor();
  bindEditor();
  document.querySelector(".publish-status").textContent = "Last published resume restored. This is now your browser draft; click Publish only if you want to republish it.";
  window.scrollTo({ top: 0, behavior: "smooth" });
};

const analyzeJob = async () => {
  syncResumeFromForm();
  const input = document.querySelector("#job-url");
  const status = document.querySelector(".job-analysis-status");
  const url = input?.value.trim();
  if (!url) { status.textContent = "Enter a job-posting URL."; return; }
  const editorKey = window.sessionStorage.getItem(editorApiKeySessionKey) || window.prompt("Enter the resume publish key to run AI analysis.");
  if (!editorKey) return;
  window.sessionStorage.setItem(editorApiKeySessionKey, editorKey);
  status.textContent = "Reading the job posting and evaluating your real-world fit…";
  try {
    const response = await fetch("/.netlify/functions/analyze-job", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-publish-key": editorKey },
      body: JSON.stringify({ url, masterResume: resumeData }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Analysis failed.");
    const score = calculateJobFitScore(result.analysis);
    const recommendation = getApplyRecommendation(score);
    result.analysis.potentialTailoredMatchMin = Math.max(result.analysis.onPaperMatch, result.analysis.potentialTailoredMatchMin);
    result.analysis.potentialTailoredMatchMax = Math.max(result.analysis.potentialTailoredMatchMin, result.analysis.potentialTailoredMatchMax);
    result.analysis.finalOpportunityScore = score;
    result.analysis.recommendation = recommendation;
    jobFit = { url: result.jobUrl || url, analysis: result.analysis, score, recommendation };
    jobAnalysis = null;
    saveJobHistory(jobFit);
    document.querySelector("#app").innerHTML = renderResumeEditor();
    bindEditor();
    document.querySelector(".job-fit-dashboard").scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    status.textContent = `Analysis failed: ${error.message}`;
  }
};

const tailorResume = async () => {
  if (!jobFit) return;
  const status = document.querySelector(".fit-status");
  const editorKey = window.sessionStorage.getItem(editorApiKeySessionKey) || window.prompt("Enter the resume publish key to tailor this resume.");
  if (!editorKey) return;
  window.sessionStorage.setItem(editorApiKeySessionKey, editorKey);
  status.textContent = "Building a truthful, job-specific resume from the master…";
  try {
    const response = await fetch("/.netlify/functions/tailor-resume", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-publish-key": editorKey },
      body: JSON.stringify({ url: jobFit.url, masterResume: resumeData, analysis: jobFit.analysis }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Tailoring failed.");
    tailoredResumeDraft = structuredClone(resumeData);
    saveTailoredDraft();
    jobAnalysis = { url: jobFit.url, result, changes: collectEvidenceGatedChanges(resumeData, result.edits) };
    saveJobHistory(jobFit, true);
    document.querySelector("#app").innerHTML = renderResumeEditor();
    bindEditor();
    document.querySelector(".job-analysis-results")?.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    status.textContent = `Tailoring failed: ${error.message}`;
  }
};

const skipJob = () => {
  if (jobFit) saveJobHistory(jobFit, false);
  jobFit = null;
  jobAnalysis = null;
  document.querySelector("#app").innerHTML = renderResumeEditor();
  bindEditor();
  document.querySelector(".job-analysis-status").textContent = "Job skipped. No resume changes were made.";
};

const clearTailoredResume = () => {
  tailoredResumeDraft = null;
  jobAnalysis = null;
  saveTailoredDraft();
  document.querySelector("#app").innerHTML = renderResumeEditor();
  bindEditor();
  document.querySelector(".publish-status").textContent = "Returned to the master resume. The job-specific draft was removed from this browser.";
};

const applyJobDraft = () => {
  if (!jobAnalysis?.changes) return;
  const selected = new Set([...document.querySelectorAll('input[name="job-suggestion"]:checked')].map((input) => input.value));
  const chosen = jobAnalysis.changes.filter((change) => selected.has(change.id));
  if (!chosen.length) {
    document.querySelector(".job-analysis-status").textContent = "Select at least one suggested change.";
    return;
  }
  const confirmationCount = chosen.filter((change) => !change.autoIncludeEligible).length;
  if (confirmationCount && !window.confirm(`${confirmationCount} selected ${confirmationCount === 1 ? "change needs" : "changes need"} your confirmation because the master resume does not fully prove the claim. Include ${confirmationCount === 1 ? "it" : "them"} anyway?`)) return;
  syncResumeFromForm();
  const nextResume = structuredClone(activeResume);
  const setChange = ({ path, after }) => {
    const parts = path.split(".");
    const last = parts.pop();
    let parent = nextResume;
    parts.forEach((part, index) => {
      if (parent[part] === undefined && after !== undefined) parent[part] = /^\d+$/.test(parts[index + 1] || last) ? [] : {};
      parent = parent[part];
    });
    if (!parent) return;
    if (after === undefined && Array.isArray(parent)) parent.splice(Number(last), 1);
    else parent[last] = after;
  };
  chosen.filter((change) => change.after !== undefined).forEach(setChange);
  chosen.filter((change) => change.after === undefined).sort((a, b) => b.path.localeCompare(a.path, undefined, { numeric: true })).forEach(setChange);
  activeResume = nextResume;
  saveDraft();
  jobAnalysis = null;
  document.querySelector("#app").innerHTML = renderResumeEditor();
  bindEditor();
  document.querySelector(".publish-status").textContent = `${chosen.length} selected AI ${chosen.length === 1 ? "change" : "changes"} applied to your browser draft. Review before publishing.`;
};

const applyReviewValue = (path, value) => {
  const parts = path.split(".");
  const last = parts.pop();
  const targetResume = tailoredResumeDraft || activeResume;
  const parent = parts.reduce((target, part) => target?.[part], targetResume);
  if (!parent) return;
  if (value === undefined && Array.isArray(parent)) parent.splice(Number(last), 1);
  else parent[last] = value;
};

const refreshReviewEditor = (message) => {
  if (jobAnalysis && !jobAnalysis.changes.length) jobAnalysis = null;
  document.querySelector("#app").innerHTML = renderResumeEditor();
  bindEditor();
  if (message) document.querySelector(".publish-status").textContent = message;
};

const resolveReviewChange = (path, action) => {
  const change = getReviewChange(path);
  if (!change) return;
  if (action === "accept") {
    if (!change.autoIncludeEligible && !window.confirm("The master resume does not fully prove this claim. Confirm that it is accurate before including it.")) return;
    applyReviewValue(path, change.after);
    if (tailoredResumeDraft) saveTailoredDraft(); else saveDraft();
  }
  jobAnalysis.changes = jobAnalysis.changes.filter((item) => item.id !== change.id);
  refreshReviewEditor(action === "accept" ? "AI change accepted into your local draft. The published master is unchanged." : "AI change rejected. Your resume was not changed.");
};

const showReviewBubble = (target) => {
  const change = getReviewChange(target.dataset.reviewPath);
  const bubble = document.querySelector(".ai-review-bubble");
  if (!change || !bubble) return;
  bubble.hidden = false;
  bubble.dataset.path = change.path;
  bubble.innerHTML = `<p class="review-label">${escapeHtml(change.label)}</p><p class="review-evidence"><strong>${escapeHtml(editTypeLabel(change.editType))}</strong> · Evidence: ${escapeHtml(evidenceLabel(change.evidenceStatus))}</p><div><small>Before</small><p>${renderSuggestionValue(change.before, "Nothing")}</p></div><div><small>After</small><p>${renderSuggestionValue(change.after, "Remove")}</p></div><div class="review-actions"><button type="button" data-review-action="accept">Accept</button><button type="button" data-review-action="reject">Reject</button><button type="button" data-review-action="edit">Edit</button></div>`;
  const rect = target.getBoundingClientRect();
  const bubbleWidth = Math.min(380, window.innerWidth - 24);
  bubble.style.width = `${bubbleWidth}px`;
  bubble.style.left = `${Math.max(12, Math.min(window.innerWidth - bubbleWidth - 12, rect.left))}px`;
  bubble.style.top = `${Math.min(window.innerHeight - 24, rect.bottom + 10)}px`;
};

const bindReviewMode = () => {
  document.querySelectorAll("[data-review-path]").forEach((target) => {
    target.addEventListener("mouseenter", () => showReviewBubble(target));
    target.addEventListener("click", (event) => { event.stopPropagation(); showReviewBubble(target); });
    target.addEventListener("focus", () => showReviewBubble(target));
  });
  document.querySelector(".ai-review-bubble")?.addEventListener("click", (event) => {
    const action = event.target.closest("[data-review-action]")?.dataset.reviewAction;
    const path = event.currentTarget.dataset.path;
    if (!action || !path) return;
    if (action === "edit") {
      const change = getReviewChange(path);
      const edited = window.prompt("Edit the proposed text before accepting it.", change?.after ?? "");
      if (edited === null) return;
      applyReviewValue(path, edited.trim());
      if (tailoredResumeDraft) saveTailoredDraft(); else saveDraft();
      jobAnalysis.changes = jobAnalysis.changes.filter((item) => item.id !== change.id);
      refreshReviewEditor("Edited AI change accepted into your local draft. The published master is unchanged.");
      return;
    }
    resolveReviewChange(path, action);
  });
};

const bindEditor = () => {
  const form = document.querySelector("#resume-form");
  form?.addEventListener("input", () => {
    syncResumeFromForm();
    saveDraft();
    document.querySelector(".editor-preview").innerHTML = `
      <div class="editor-preview-heading">
        <p class="section-kicker">Resume Preview</p>
      </div>
      ${renderPdfResumeDocument(tailoredResumeDraft || activeResume, Boolean(jobAnalysis?.changes?.length))}
    `;
  });

  document.querySelector('[data-action="save-draft"]')?.addEventListener("click", () => {
    syncResumeFromForm();
    saveDraft();
    document.querySelector(".publish-status").textContent = "Draft saved in this browser.";
  });

  document.querySelector('[data-action="publish"]')?.addEventListener("click", publishResume);
  document.querySelector('[data-action="download-txt"]')?.addEventListener("click", downloadResumeText);
  document.querySelector('[data-action="download-json"]')?.addEventListener("click", downloadResumeJson);
  document.querySelector('[data-action="restore-published"]')?.addEventListener("click", restorePublishedResume);
  document.querySelector('[data-action="analyze-job"]')?.addEventListener("click", analyzeJob);
  document.querySelector('[data-action="tailor-resume"]')?.addEventListener("click", tailorResume);
  document.querySelector('[data-action="skip-job"]')?.addEventListener("click", skipJob);
  document.querySelector('[data-action="clear-tailored"]')?.addEventListener("click", clearTailoredResume);
  document.querySelector('[data-action="apply-job-draft"]')?.addEventListener("click", applyJobDraft);
  document.querySelector('[data-action="select-suggestions"]')?.addEventListener("click", () => document.querySelectorAll('input[name="job-suggestion"]').forEach((input) => { input.checked = true; }));
  document.querySelector('[data-action="clear-suggestions"]')?.addEventListener("click", () => document.querySelectorAll('input[name="job-suggestion"]').forEach((input) => { input.checked = false; }));
  document.querySelectorAll('input[name="job-suggestion"]').forEach((input) => input.addEventListener("change", () => {
    const count = document.querySelectorAll('input[name="job-suggestion"]:checked').length;
    document.querySelector(".job-analysis-status").textContent = `${count} ${count === 1 ? "change" : "changes"} selected.`;
  }));
  bindReviewMode();
};

const bindHiddenEditorTrigger = () => {
  document.querySelector(".brand")?.addEventListener("click", (event) => {
    if (!event.shiftKey) return;

    event.preventDefault();
    if (!unlockResumeEditor({ forcePrompt: true })) return;
    window.location.hash = "#resume-editor";
  });
};

const render = () => {
  loadDraft();

  const projectSlug = window.location.hash.match(/^#project\/(.+)/)?.[1];
  const project = projectGroups.find((item) => item.slug === projectSlug);
  const route = window.location.hash.replace("#", "");

  document.body.classList.toggle("portfolio-view", !project && route !== "resume-editor" && route !== "resume-print");

  if (route === "resume-editor") {
    if (!unlockResumeEditor()) return;

    document.querySelector("#app").innerHTML = renderResumeEditor();
    bindEditor();
    bindHiddenEditorTrigger();
    window.scrollTo(0, 0);
    return;
  }

  if (route === "resume-print") {
    document.querySelector("#app").innerHTML = renderPrintResume();
    document.querySelector('[data-action="print-resume"]')?.addEventListener("click", () => window.print());
    document.querySelector('[data-action="download-txt"]')?.addEventListener("click", downloadResumeText);
    window.scrollTo(0, 0);
    return;
  }

  document.querySelector("#app").innerHTML = project ? renderProject(project) : renderPortfolio();
  if (!project) bindPortfolio();
  bindHiddenEditorTrigger();

  if (project) {
    window.scrollTo(0, 0);
  } else if (window.location.hash && window.location.hash !== "#/") {
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }
};

window.addEventListener("hashchange", render);
render();

# Codex Status

Last updated: 2026-09-05

## Current State

- Repository: `/Users/brianflieck/career-ops/bflieck-site`
- Branch: `main`, synced with `origin/main` at `36cb5ad` (`Add reference-style resume review and visibility controls`).
- Production URL: `https://bflieck.com/`
- The stylized dark portfolio remains the public index.
- The password-protected editor route is `#resume-editor`; Shift-clicking the Brian Flieck brand opens it.
- The print/export route is `#resume-print`.

## Resume Editor and Export

- Resume content comes from `src/resumeData.json`; browser drafts use local-storage key `bflieck-resume-draft`.
- The editor and live preview follow `documents/references/Brian_Flieck_Resume_Reference.pdf`.
- Export order: header, Professional Summary, Product Leadership when enabled, Core Expertise, Selected Accomplishments, Professional Experience, and Early Career.
- The PDF/print export uses the same reference-style renderer as the editor preview.
- TXT and JSON downloads remain available.
- The explicit Publish action remains the only path that updates the master resume through GitHub.

## Visibility Controls

- Visible/Hidden controls cover Professional Summary, Product Leadership, Core Expertise, Selected Accomplishments, Professional Experience, and Early Career.
- Every accomplishment metric has its own Visible/Hidden control.
- Settings update the preview immediately and are saved with the browser draft.
- On the index: Summary controls About, Accomplishments control Impact, Experience controls Experience, and Core Expertise controls the focus-area panel.
- Hidden metrics are omitted from the index, preview, PDF export, and local TXT download without deleting their content.

## AI Review

- `netlify/functions/analyze-job.js` reads a public job URL, calls the OpenAI Responses API, and returns keywords, a summary, and a fact-preserving tailored resume.
- AI proposals remain separate from `activeResume` until individually accepted.
- Proposals are highlighted inline in the reference-style preview.
- Hovering, focusing, or clicking opens a Before/After bubble with Accept, Reject, and Edit.
- Accept and Edit update only the local browser draft. Reject leaves it unchanged. Publishing is separate.
- Production AI was successfully tested on 2026-09-05: HTTP 200, summary returned, 20 keywords, and a tailored resume.
- `OPENAI_RESUME_MODEL` defaults to `gpt-5.4-mini` when unset.

## Two-Phase Resume Fixer

- Phase 1 is an evidence-based Job Fit Analysis and never rewrites resume content.
- `netlify/functions/analyze-job.js` now returns a strict structured fit assessment with seven capped weighted categories, matched/transferable/missing requirements, dealbreakers, compensation, three secondary scores, and tailoring potential.
- `src/jobFit.js` calculates the total score and recommendation programmatically: 85+ Strong Apply, 70+ Apply, 55+ Stretch Apply, and below 55 Skip.
- Phase 2 runs only after the explicit Tailor My Resume action through `netlify/functions/tailor-resume.js`.
- `netlify/functions/job-utils.js` contains the existing SSRF-safe URL validation and scraper shared by both phases.
- Both phases always receive the imported published master `src/resumeData.json`, never a prior local or tailored draft.
- Tailored output is stored separately in browser key `bflieck-tailored-resume-draft`; accepting suggestions cannot overwrite the master resume.
- Phase 1 results are saved as lightweight browser-only history under `bflieck-job-fit-history`; there is no server database.
- `tests/jobFit.test.mjs` covers strong, stretch, poor, invalid-category, and recommendation-boundary cases.

## Netlify and Deployment

- Functions remain at `netlify/functions/analyze-job.js` and `netlify/functions/publish-resume.js`.
- `netlify.toml` builds with `npm run build` and publishes `dist`.
- `.github/workflows/netlify.yml` deploys pushes to `main` using GitHub secrets.
- Latest successful production deployment: commit `36cb5ad`, GitHub Actions run `34007296870`.
- The local Netlify CLI is not linked or logged in; deployment uses GitHub Actions.

## Validation

- `npm run build` passes.
- Production returns HTTP 200 and serves the bundle from commit `36cb5ad`.
- Local preview normally runs at `http://127.0.0.1:5173/`.

## Local-Only Files

- `documents/references/Brian_Flieck_Resume_Reference.pdf` is intentionally untracked and was not deployed.
- `documents/Brian Flieck _ Creative Technology.pdf` is intentionally untracked and was not deployed.
- Preserve these user files unless explicitly asked otherwise.

## Main Files

- `src/main.js`: routes, renderers, editor, visibility, AI review, downloads, and publishing UI.
- `src/styles.css`: index, editor, AI review, reference resume, and print styling.
- `src/resumeData.json`: published master resume data.
- `netlify/functions/analyze-job.js`: protected job analysis and OpenAI integration.
- `netlify/functions/publish-resume.js`: protected GitHub publishing integration.

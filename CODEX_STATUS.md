# Codex Status

Last updated: 2026-09-08

## Current State

- Repository: `/Users/brianflieck/career-ops/bflieck-site`
- Branch: `main`, synced with `origin/main` at `d417ba1` (`Refine opportunity fit scoring`).
- Production URL: `https://bflieck.com/`
- The stylized dark portfolio remains the public index.
- The password-protected editor route is `#resume-editor`; Shift-clicking the Brian Flieck brand opens it and always requests the password.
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

- `netlify/functions/analyze-job.js` reads a public job URL, calls the OpenAI Responses API, and returns the structured Phase 1 fit assessment.
- AI proposals remain separate from `activeResume` until individually accepted.
- Proposals are highlighted inline in the reference-style preview.
- Hovering, focusing, or clicking opens a Before/After bubble with Accept, Reject, and Edit.
- Accept and Edit update only the local browser draft. Reject leaves it unchanged. Publishing is separate.
- Production AI was successfully tested on 2026-09-06. Both Phase 1 and Phase 2 returned HTTP 200 with valid structured output.
- `OPENAI_RESUME_MODEL` defaults to `gpt-5.4-mini` when unset.

## Two-Phase Resume Fixer

- Phase 1 is an evidence-based Job Fit Analysis and never rewrites resume content.
- The current local update changes Phase 1 to four distinct model scores: On-Paper Match, Actual Transferable Fit, Interview Defensibility, and Career Upside. It also returns typed gaps, hard requirements, interview tests, ATS risk, and truthful tailoring potential.
- `src/jobFit.js` calculates the Final Opportunity Score programmatically using 20% On-Paper Match, 40% Actual Transferable Fit, 25% Interview Defensibility, and 15% Career Upside. A fatal unmet hard requirement caps it at 49; a title/terminology mismatch cannot trigger the cap.
- Recommendations are derived locally: 90+ Priority Apply, 80+ Strong Apply, 70+ Apply, 60+ Stretch Apply, 50+ Low-Priority Apply, and below 50 Skip.
- Phase 2 runs only after the explicit Tailor My Resume action through `netlify/functions/tailor-resume.js`.
- The current local Phase 2 update returns a small set of evidence-gated edits instead of a fully rewritten resume. Each edit includes its exact resume path, evidence status, edit type, reason, target requirement, impact, and risk.
- `netlify/functions/tailoring-utils.js` validates edit paths against the master resume, derives automatic eligibility, excludes unsupported or mismatched claims, preserves confirmation-required claims as optional, and keeps unresolved gaps visible.
- Only directly supported and cross-resume-supported edits are automatically eligible. Confirmation-required edits require an explicit browser confirmation; unsupported edits never enter the reviewable tailored draft.
- `netlify/functions/job-utils.js` contains the SSRF-safe URL validation and scraper shared by both phases, including a fallback to Oracle Recruiting's anonymous job-detail API for JavaScript-rendered Candidate Experience postings.
- Both phases always receive the imported published master `src/resumeData.json`, never a prior local or tailored draft.
- Tailored output is stored separately in browser key `bflieck-tailored-resume-draft`; accepting suggestions cannot overwrite the master resume.
- Phase 1 results are saved as lightweight browser-only history under `bflieck-job-fit-history`; there is no server database.
- `tests/jobFit.test.mjs` covers weighted math, score validation, fatal caps, title-mismatch protection, and all recommendation bands; `tests/jobUtils.test.mjs` covers Oracle Candidate Experience URL recognition and API URL construction; `tests/tailoringEvidence.test.mjs` covers evidence eligibility, confirmation gating, unsupported claims, immutable fields, unresolved gaps, and low edit counts.

## Netlify and Deployment

- Functions remain at `netlify/functions/analyze-job.js` and `netlify/functions/publish-resume.js`.
- `netlify.toml` builds with `npm run build` and publishes `dist`.
- `.github/workflows/netlify.yml` deploys pushes to `main` using GitHub secrets.
- Latest successful production deployment: commit `d417ba1`, GitHub Actions run `34300889352`.
- The local Netlify CLI is not linked or logged in; deployment uses GitHub Actions.

## Validation

- `npm run build` passes.
- Production returns HTTP 200 and serves the bundle from commit `d417ba1`. The evidence-gated Phase 2 update is local and has not been deployed.
- Live model calibration checks: GALE Creative Operations Manager scored 73 (Apply), Hasbro Creative Operations Specialist scored 59 (Stretch Apply), Spring Oak Registered Nurse scored 1 (Skip), a Workfront Administrator role scored 80 with low compensation/level mismatch flagged, and a technical Workfront consulting role scored 74 with implementation and certification gaps flagged.
- Phase 2 returned a valid tailored resume with the original employer and accomplishment counts preserved.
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

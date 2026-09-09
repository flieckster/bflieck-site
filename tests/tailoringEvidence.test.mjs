import assert from "node:assert/strict";
import test from "node:test";
import { isAutoIncludeEligible, normalizeTailoringResult } from "../netlify/functions/tailoring-utils.js";

const masterResume = {
  profile: "Enterprise workflow leader.",
  experience: [{ bullets: ["Redesigned Workfront workflow and improved cycle time by 23%.", "Gathered requirements, prioritized workflows, and aligned stakeholders.", "Built AI-enabled internal application."] }],
};

const edit = (overrides = {}) => ({
  resumePath: "experience.0.bullets.0", resumeSection: "Experience",
  originalText: masterResume.experience[0].bullets[0], suggestedText: "Led enterprise workflow redesign in Workfront, improving cycle time by 23%.",
  editType: "SAFE_REWRITE", evidenceStatus: "DIRECTLY_SUPPORTED", evidenceReason: "Same platform, action, and metric.",
  targetRequirement: "Workflow leadership", expectedImpact: "Clarifies ownership.", riskLevel: "LOW", ...overrides,
});

const result = (edits) => ({
  tailoringSummary: "Use fewer, stronger edits.", keywords: [], edits, doNotAdd: [], unresolvedGaps: ["Formal product tenure remains unresolved."],
  currentResumeMatch: 40, estimatedTailoredMatchMin: 50, estimatedTailoredMatchMax: 60, finalTailoringPrinciple: "Stay defensible.",
});

test("directly supported safe rewrite is eligible", () => {
  const normalized = normalizeTailoringResult(result([edit()]), masterResume, { onPaperMatch: 55 });
  assert.equal(normalized.edits[0].autoIncludeEligible, true);
  assert.equal(normalized.currentResumeMatch, 55);
});

test("cross-resume evidence is eligible", () => {
  assert.equal(isAutoIncludeEligible("SUPPORTED_BY_CROSS_RESUME_EVIDENCE"), true);
});

test("product backlog claim requires confirmation and is not eligible", () => {
  const normalized = normalizeTailoringResult(result([edit({ resumePath: "experience.0.bullets.1", originalText: masterResume.experience[0].bullets[1], suggestedText: "Owned product backlog.", editType: "NEEDS_BRIAN_CONFIRMATION", evidenceStatus: "NEEDS_BRIAN_CONFIRMATION", evidenceReason: "Related work is present, but formal backlog ownership is not explicit.", riskLevel: "HIGH" })]), masterResume);
  assert.equal(normalized.edits[0].autoIncludeEligible, false);
  assert.equal(normalized.confirmationNeeded.length, 1);
});

test("unsupported agentic AI strategy is excluded from edits", () => {
  const normalized = normalizeTailoringResult(result([edit({ resumePath: "experience.0.bullets.2", originalText: masterResume.experience[0].bullets[2], suggestedText: "Led enterprise agentic AI strategy.", editType: "DO_NOT_ADD", evidenceStatus: "UNSUPPORTED", evidenceReason: "The resume only supports building an internal AI-enabled application.", riskLevel: "HIGH" })]), masterResume);
  assert.equal(normalized.edits.length, 0);
  assert.equal(normalized.doNotAdd.length, 1);
});

test("immutable or mismatched resume fields cannot enter the tailored draft", () => {
  const normalized = normalizeTailoringResult(result([edit({ resumePath: "experience.0.role", originalText: "Creative Technologist", suggestedText: "Product Manager" })]), masterResume);
  assert.equal(normalized.edits.length, 0);
  assert.equal(normalized.doNotAdd.length, 1);
});

test("unresolved experience gaps remain visible and tailored range cannot regress", () => {
  const normalized = normalizeTailoringResult(result([]), masterResume, { onPaperMatch: 70 });
  assert.deepEqual(normalized.unresolvedGaps, ["Formal product tenure remains unresolved."]);
  assert.equal(normalized.estimatedTailoredMatchMin, 70);
  assert.equal(normalized.estimatedTailoredMatchMax, 70);
});

test("a strongly matching resume may produce only a few edits", () => {
  const normalized = normalizeTailoringResult(result([edit(), edit({ resumePath: "profile", originalText: masterResume.profile, suggestedText: "Enterprise workflow and automation leader." })]), masterResume);
  assert.equal(normalized.edits.length, 2);
});

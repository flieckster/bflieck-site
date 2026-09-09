import assert from "node:assert/strict";
import test from "node:test";
import { calculateJobFitScore, getApplyRecommendation, hasFatalHardDisqualifier } from "../src/jobFit.js";

const analysis = (scores, hardRequirements = []) => ({ ...scores, hardRequirements });

test("calculates the weighted final opportunity score", () => {
  assert.equal(calculateJobFitScore(analysis({ onPaperMatch: 55, transferableFit: 84, interviewDefensibility: 81, careerUpside: 94 })), 79);
});

test("caps a score at 49 for a fatal unmet hard requirement", () => {
  const result = analysis(
    { onPaperMatch: 80, transferableFit: 85, interviewDefensibility: 80, careerUpside: 90 },
    [{ requirement: "Active professional license", category: "PROFESSIONAL_LICENSE", status: "NOT MET", fatal: true }],
  );
  assert.equal(hasFatalHardDisqualifier(result), true);
  assert.equal(calculateJobFitScore(result), 49);
  assert.equal(getApplyRecommendation(49), "SKIP");
});

test("does not cap a title or terminology mismatch", () => {
  const result = analysis(
    { onPaperMatch: 55, transferableFit: 84, interviewDefensibility: 81, careerUpside: 94 },
    [{ requirement: "Eight years with a Product Manager title", category: "TITLE_OR_TERMINOLOGY", status: "NOT MET", fatal: true }],
  );
  assert.equal(hasFatalHardDisqualifier(result), false);
  assert.equal(calculateJobFitScore(result), 79);
});

test("rejects missing, fractional, or out-of-range component scores", () => {
  assert.throws(() => calculateJobFitScore(analysis({ onPaperMatch: 101, transferableFit: 50, interviewDefensibility: 50, careerUpside: 50 })), /Invalid onPaperMatch/);
  assert.throws(() => calculateJobFitScore(analysis({ onPaperMatch: 50.5, transferableFit: 50, interviewDefensibility: 50, careerUpside: 50 })), /Invalid onPaperMatch/);
  assert.throws(() => calculateJobFitScore(analysis({ onPaperMatch: 50, transferableFit: 50, interviewDefensibility: 50 })), /Invalid careerUpside/);
});

test("recommendation thresholds are deterministic", () => {
  assert.equal(getApplyRecommendation(95), "PRIORITY APPLY");
  assert.equal(getApplyRecommendation(85), "STRONG APPLY");
  assert.equal(getApplyRecommendation(75), "APPLY");
  assert.equal(getApplyRecommendation(65), "STRETCH APPLY");
  assert.equal(getApplyRecommendation(55), "LOW-PRIORITY APPLY");
  assert.equal(getApplyRecommendation(45), "SKIP");
});

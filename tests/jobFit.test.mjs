import assert from "node:assert/strict";
import test from "node:test";
import { calculateJobFitScore, getApplyRecommendation } from "../src/jobFit.js";

const analysis = (scores) => ({ scores: Object.fromEntries(Object.entries(scores).map(([key, [score, max]]) => [key, { score, max }])) });

test("strong match produces STRONG APPLY", () => {
  const score = calculateJobFitScore(analysis({ coreResponsibilities: [28, 30], requiredExperience: [23, 25], seniorityScope: [14, 15], domainExperience: [9, 10], technicalAlignment: [9, 10], leadership: [5, 5], educationCertifications: [4, 5] }));
  assert.equal(score, 92);
  assert.equal(getApplyRecommendation(score), "STRONG APPLY");
});

test("partial match produces STRETCH APPLY", () => {
  const score = calculateJobFitScore(analysis({ coreResponsibilities: [19, 30], requiredExperience: [14, 25], seniorityScope: [10, 15], domainExperience: [4, 10], technicalAlignment: [6, 10], leadership: [4, 5], educationCertifications: [3, 5] }));
  assert.equal(score, 60);
  assert.equal(getApplyRecommendation(score), "STRETCH APPLY");
});

test("poor match produces SKIP", () => {
  const score = calculateJobFitScore(analysis({ coreResponsibilities: [8, 30], requiredExperience: [5, 25], seniorityScope: [4, 15], domainExperience: [1, 10], technicalAlignment: [2, 10], leadership: [2, 5], educationCertifications: [0, 5] }));
  assert.equal(score, 22);
  assert.equal(getApplyRecommendation(score), "SKIP");
});

test("rejects a category score above its fixed maximum", () => {
  assert.throws(() => calculateJobFitScore(analysis({ coreResponsibilities: [31, 30], requiredExperience: [0, 25], seniorityScope: [0, 15], domainExperience: [0, 10], technicalAlignment: [0, 10], leadership: [0, 5], educationCertifications: [0, 5] })), /Invalid coreResponsibilities/);
});

test("recommendation thresholds are deterministic", () => {
  assert.equal(getApplyRecommendation(85), "STRONG APPLY");
  assert.equal(getApplyRecommendation(70), "APPLY");
  assert.equal(getApplyRecommendation(55), "STRETCH APPLY");
  assert.equal(getApplyRecommendation(54), "SKIP");
});

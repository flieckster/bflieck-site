const scoreFields = ["onPaperMatch", "transferableFit", "interviewDefensibility", "careerUpside"];

const validateScore = (value, label) => {
  if (!Number.isInteger(value) || value < 0 || value > 100) throw new Error(`Invalid ${label} score.`);
  return value;
};

export const hasFatalHardDisqualifier = (analysis) => (analysis?.hardRequirements || []).some((requirement) =>
  requirement.fatal === true
  && requirement.status === "NOT MET"
  && requirement.category !== "TITLE_OR_TERMINOLOGY");

export const calculateJobFitScore = (analysis) => {
  scoreFields.forEach((key) => validateScore(analysis?.[key], key));
  const weightedScore = Math.round(
    (analysis.onPaperMatch * 0.20)
    + (analysis.transferableFit * 0.40)
    + (analysis.interviewDefensibility * 0.25)
    + (analysis.careerUpside * 0.15),
  );
  return hasFatalHardDisqualifier(analysis) ? Math.min(weightedScore, 49) : weightedScore;
};

export const getApplyRecommendation = (score) => {
  validateScore(score, "final opportunity");
  if (score >= 90) return "PRIORITY APPLY";
  if (score >= 80) return "STRONG APPLY";
  if (score >= 70) return "APPLY";
  if (score >= 60) return "STRETCH APPLY";
  if (score >= 50) return "LOW-PRIORITY APPLY";
  return "SKIP";
};

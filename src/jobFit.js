export const scoreCategories = [
  ["coreResponsibilities", "Core Responsibilities", 30],
  ["requiredExperience", "Required Experience / Skills", 25],
  ["seniorityScope", "Seniority & Scope", 15],
  ["domainExperience", "Domain / Industry", 10],
  ["technicalAlignment", "Technical / Tools", 10],
  ["leadership", "Leadership / Stakeholders", 5],
  ["educationCertifications", "Education / Certifications", 5],
];

export const calculateJobFitScore = (analysis) => scoreCategories.reduce((total, [key, , expectedMax]) => {
  const category = analysis?.scores?.[key];
  if (!category || !Number.isInteger(category.score) || category.max !== expectedMax || category.score < 0 || category.score > expectedMax) {
    throw new Error(`Invalid ${key} score.`);
  }
  return total + category.score;
}, 0);

export const getApplyRecommendation = (score) => {
  if (!Number.isInteger(score) || score < 0 || score > 100) throw new Error("Invalid job fit score.");
  return score >= 85 ? "STRONG APPLY" : score >= 70 ? "APPLY" : score >= 55 ? "STRETCH APPLY" : "SKIP";
};

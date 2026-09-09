const safeEvidence = new Set(["DIRECTLY_SUPPORTED", "SUPPORTED_BY_CROSS_RESUME_EVIDENCE"]);
const editablePath = /^(title|headline|profileTitle|profile|productLeadership\.\d+|accomplishments\.\d+\.(title|description)|experience\.\d+\.bullets\.\d+|skills\.\d+\.items\.\d+)$/;

export const isAutoIncludeEligible = (evidenceStatus) => safeEvidence.has(evidenceStatus);

export const getResumeValue = (resume, path) => path.split(".").reduce((value, part) => value?.[part], resume);

export const normalizeTailoringResult = (result, masterResume, phaseOne = {}) => {
  const doNotAdd = [...(result.doNotAdd || [])];
  const edits = [];
  for (const edit of result.edits || []) {
    const original = editablePath.test(edit.resumePath) ? getResumeValue(masterResume, edit.resumePath) : undefined;
    const supported = edit.evidenceStatus !== "UNSUPPORTED" && edit.editType !== "DO_NOT_ADD";
    if (typeof original !== "string" || original !== edit.originalText || !edit.suggestedText?.trim() || edit.suggestedText === original || !supported) {
      doNotAdd.push({
        claim: edit.suggestedText || "Invalid proposed edit",
        reason: supported ? "The proposed edit could not be tied exactly to an editable master-resume field." : edit.evidenceReason,
        targetRequirement: edit.targetRequirement,
      });
      continue;
    }
    edits.push({ ...edit, autoIncludeEligible: isAutoIncludeEligible(edit.evidenceStatus) });
  }
  const currentResumeMatch = Number.isInteger(phaseOne.onPaperMatch) ? phaseOne.onPaperMatch : result.currentResumeMatch;
  const estimatedTailoredMatchMin = Math.max(currentResumeMatch, result.estimatedTailoredMatchMin);
  const estimatedTailoredMatchMax = Math.max(estimatedTailoredMatchMin, result.estimatedTailoredMatchMax);
  return { ...result, edits, confirmationNeeded: edits.filter((edit) => edit.evidenceStatus === "NEEDS_BRIAN_CONFIRMATION"), doNotAdd, currentResumeMatch, estimatedTailoredMatchMin, estimatedTailoredMatchMax };
};

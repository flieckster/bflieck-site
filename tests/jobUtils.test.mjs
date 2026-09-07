import assert from "node:assert/strict";
import test from "node:test";
import { getOracleRecruitingDetailsUrl } from "../netlify/functions/job-utils.js";

test("builds an Oracle Recruiting detail API URL from a candidate job URL", () => {
  const pageUrl = new URL("https://jpmc.fa.oraclecloud.com/hcmUI/CandidateExperience/en/sites/CX_1001/job/210764085?utm_source=LinkedIn");
  const detailsUrl = getOracleRecruitingDetailsUrl(pageUrl);

  assert.equal(detailsUrl.origin, pageUrl.origin);
  assert.equal(detailsUrl.pathname, "/hcmRestApi/resources/latest/recruitingCEJobRequisitionDetails");
  assert.equal(detailsUrl.searchParams.get("expand"), "all");
  assert.equal(detailsUrl.searchParams.get("onlyData"), "true");
  assert.equal(detailsUrl.searchParams.get("finder"), 'ById;Id="210764085",siteNumber=CX_1001');
});

test("does not create an Oracle detail URL for unrelated hosts", () => {
  assert.equal(getOracleRecruitingDetailsUrl(new URL("https://example.com/jobs/123")), null);
});

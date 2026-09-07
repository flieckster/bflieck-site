import dns from "node:dns/promises";
import net from "node:net";

export const jsonResponse = (statusCode, body) => ({
  statusCode,
  headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  body: JSON.stringify(body),
});

const isPrivateIp = (address) => {
  if (net.isIPv4(address)) {
    const [a, b] = address.split(".").map(Number);
    return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
  }
  return address === "::1" || address.startsWith("fc") || address.startsWith("fd") || address.startsWith("fe80:");
};

const validatePublicUrl = async (value) => {
  let url;
  try { url = new URL(value); } catch { throw new Error("Enter a valid job-posting URL."); }
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) throw new Error("Only public HTTP or HTTPS URLs are supported.");
  if (url.hostname === "localhost" || url.hostname.endsWith(".local")) throw new Error("Local URLs are not supported.");
  const addresses = await dns.lookup(url.hostname, { all: true });
  if (!addresses.length || addresses.some(({ address }) => isPrivateIp(address))) throw new Error("That URL does not resolve to a public website.");
  return url;
};

const decodeHtml = (value) => value
  .replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&quot;/gi, '"')
  .replace(/&#39;|&apos;/gi, "'").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">");

const htmlToText = (html) => decodeHtml(html
  .replace(/<script\b(?![^>]*type=["']application\/ld\+json["'])[^>]*>[\s\S]*?<\/script>/gi, " ")
  .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
  .replace(/<[^>]+>/g, " ").replace(/\s+/g, " ")).trim().slice(0, 60000);

export const getOracleRecruitingDetailsUrl = (url) => {
  if (!/\.fa(?:\.[a-z0-9-]+)?\.oraclecloud\.com$/i.test(url.hostname)) return null;
  const match = url.pathname.match(/\/hcmUI\/CandidateExperience\/[^/]+\/sites\/([^/]+)\/job\/([^/?#]+)/i);
  if (!match) return null;

  const detailsUrl = new URL("/hcmRestApi/resources/latest/recruitingCEJobRequisitionDetails", url.origin);
  detailsUrl.searchParams.set("expand", "all");
  detailsUrl.searchParams.set("onlyData", "true");
  detailsUrl.searchParams.set("finder", `ById;Id="${decodeURIComponent(match[2])}",siteNumber=${decodeURIComponent(match[1])}`);
  return detailsUrl;
};

const jsonToText = (value, label = "") => {
  if (value === null || value === undefined || value === "") return "";
  if (Array.isArray(value)) return value.map((item) => jsonToText(item, label)).filter(Boolean).join("\n");
  if (typeof value === "object") {
    return Object.entries(value)
      .filter(([key]) => key !== "links")
      .map(([key, item]) => jsonToText(item, key))
      .filter(Boolean)
      .join("\n");
  }
  if (typeof value === "string") {
    const text = htmlToText(value);
    return text ? `${label}: ${text}` : "";
  }
  return `${label}: ${String(value)}`;
};

const fetchOracleRecruitingPosting = async (pageUrl) => {
  const detailsUrl = getOracleRecruitingDetailsUrl(pageUrl);
  if (!detailsUrl) return null;
  await validatePublicUrl(detailsUrl.href);
  const response = await fetch(detailsUrl, {
    signal: AbortSignal.timeout(12000),
    headers: { Accept: "application/json", "User-Agent": "Mozilla/5.0 (compatible; ResumeJobAnalyzer/2.0)" },
  });
  if (!response.ok) throw new Error(`The Oracle job-detail service returned ${response.status}.`);
  const text = jsonToText(await response.json()).replace(/\s+/g, " ").trim().slice(0, 60000);
  if (text.length < 300) throw new Error("Oracle did not return enough job-description text. The posting may have expired.");
  return text;
};

export const fetchJobPosting = async (value) => {
  let url = await validatePublicUrl(value);
  for (let redirectCount = 0; redirectCount <= 4; redirectCount += 1) {
    const response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(12000), headers: { "User-Agent": "Mozilla/5.0 (compatible; ResumeJobAnalyzer/2.0)" } });
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location || redirectCount === 4) throw new Error("The job page redirected too many times.");
      url = await validatePublicUrl(new URL(location, url).href);
      continue;
    }
    if (!response.ok) throw new Error(`The job page returned ${response.status}.`);
    let text = htmlToText(await response.text());
    if (text.length < 300) text = await fetchOracleRecruitingPosting(url) || text;
    if (text.length < 300) throw new Error("The page did not expose enough job-description text. Try the employer's direct posting URL.");
    return { url, text };
  }
  throw new Error("The job page could not be loaded.");
};

export const requireEditorAccess = (event) => {
  if (!process.env.OPENAI_API_KEY) return jsonResponse(500, { error: "AI analysis is not configured. Add OPENAI_API_KEY in Netlify." });
  if (!process.env.RESUME_PUBLISH_KEY || event.headers["x-publish-key"] !== process.env.RESUME_PUBLISH_KEY) return jsonResponse(401, { error: "Invalid resume editor key." });
  return null;
};

export const readOutputJson = (result) => {
  const outputText = result.output?.flatMap((item) => item.content || []).find((item) => item.type === "output_text")?.text;
  if (!outputText) throw new Error("The AI response could not be read.");
  return JSON.parse(outputText);
};

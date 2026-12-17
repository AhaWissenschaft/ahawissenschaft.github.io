export const BASE_WALLET = "0x80ba603b4f97e2fb35960f35aaff961b77c5c8fc";
export const PAYPAL_BASE = "https://paypal.me/AhaWissenschaft";

export const PACKAGES = {
  QUICK: {
    code: "QUICK",
    name: "Quick Rescue Audit",
    priceEur: 249,
    priceUsdc: 270,
    maxRepos: 1,
    maxFiles: 500,
    deliveryHours: 48,
    paypalUrl: `${PAYPAL_BASE}/249EUR`,
    deliverables: [
      "Executive HTML/PDF report with 0-100 health score",
      "AUDIT_REPORT.md + audit.json + audit.sarif (SARIF 2.1.0)",
      "100% disk-verified file:line findings & secret check",
      "Prioritized 30-minute immediate remediation plan"
    ]
  },
  AGENCY: {
    code: "AGENCY",
    name: "Agency & AI-Debt Audit",
    priceEur: 490,
    priceUsdc: 530,
    maxRepos: 3,
    maxFiles: 5000,
    deliveryHours: 48,
    paypalUrl: `${PAYPAL_BASE}/490EUR`,
    deliverables: [
      "Up to 3 repositories / 5,000 files",
      "Executive HTML/PDF + Markdown + JSON + SARIF 2.1.0",
      "Git-churn hotspots & reusable module extraction plan",
      "EU-CRA Annex I & data-minimal hygiene protocol",
      "Local SQLite FTS5 index + ready-to-run MCP server setup for Claude Code / Cursor"
    ]
  }
};

export const X402_OFFERING = {
  endpointCount: 19,
  minPriceUsd: 0.003,
  currency: "Base Mainnet USDC",
  serverUrl: "https://syntravariga-revenue-router.fly.dev",
  registryUrl: "https://www.x402scan.com/server/03457609-878f-41d4-8f65-ec497c7768c0"
};

export function sanitizeHandle(raw) {
  return String(raw || "").trim().replace(/[^a-zA-Z0-9._-]/g, "").slice(0, 32);
}

export function recommendationFor(args) {
  const repoCount = args?.repoCount;
  const approxFiles = args?.approxFiles;
  const needsMcpOrCra = Boolean(args?.needsMcpOrCra);
  const preferFreeFirst = Boolean(args?.preferFreeFirst);

  if (!Number.isInteger(repoCount) || repoCount < 1 || repoCount > 100) {
    return { ok: false, field: "repoCount", reason: "repoCount must be an integer between 1 and 100." };
  }
  if (!Number.isInteger(approxFiles) || approxFiles < 1 || approxFiles > 100000) {
    return { ok: false, field: "approxFiles", reason: "approxFiles must be an integer between 1 and 100000." };
  }
  if (repoCount > 3 || approxFiles > 5000) {
    return {
      ok: true,
      recommendedPackage: "CUSTOM_MULTI_PACK",
      suggestedOrderCount: Math.max(Math.ceil(repoCount / 3), Math.ceil(approxFiles / 5000)),
      basePackage: structuredClone(PACKAGES.AGENCY),
      freePreviewUrl: "../veriforge/",
      note: "Project exceeds the standard 3-repo / 5,000-file AGENCY cap; split across multiple Agency & AI-Debt Audit units or inspect slices first in the free browser scanner."
    };
  }
  if (preferFreeFirst && repoCount === 1 && approxFiles <= 100 && !needsMcpOrCra) {
    return {
      ok: true,
      recommendedPackage: "FREE_BROWSER_FIRST",
      estimatedEur: 0,
      freePreviewUrl: "../veriforge/",
      paidUpgradeOption: structuredClone(PACKAGES.QUICK),
      note: "You can scan a small single repo right away with 0 KB upload in the free VeriForge Browser App, and optionally upgrade to QUICK (€249 / 270 USDC) for SARIF 2.1.0, PDF report, and a 30-minute remediation plan."
    };
  }
  if (repoCount > 1 || approxFiles > 500 || needsMcpOrCra) {
    return {
      ok: true,
      recommendedPackage: "AGENCY",
      packageDetails: structuredClone(PACKAGES.AGENCY),
      freePreviewUrl: "../veriforge/",
      note: "Agency & AI-Debt Audit (€490 / 530 USDC) fits multi-repo codebases, >500 files, EU-CRA Annex I hygiene, or SQLite FTS5 + MCP integration."
    };
  }
  return {
    ok: true,
    recommendedPackage: "QUICK",
    packageDetails: structuredClone(PACKAGES.QUICK),
    freePreviewUrl: "../veriforge/",
    note: "Quick Rescue Audit (€249 / 270 USDC) fits a single repository up to 500 files with 48h delivery."
  };
}

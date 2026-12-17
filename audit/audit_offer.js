import {
  BASE_WALLET,
  PAYPAL_BASE,
  PACKAGES,
  X402_OFFERING,
  sanitizeHandle,
  recommendationFor
} from "./catalog_data.js";

const STORAGE_KEY = "veriforge_audit_lang";

const TRANSLATIONS = {
  de: {
    nav_hub: "AhaWissenschaft Hub",
    nav_app: "Live Browser-App (Gratis)",
    nav_sample: "Beispielbericht",
    nav_krs: "KRS Shield",
    eyebrow: "Lokale Analyse · 4 Gegencheck-Bots & Auto-Tuning · Datensparsam & EU-CRA-Check",
    hero_title: "VeriForge Audit: 48h Local Code & AI-Debt Rescue",
    hero_lead: "Ihr Codebase-Prototyp wächst schnell — aber versteckte Secrets, KI-Copy-Paste-Dubletten, verschluckte Exceptions, SQL-/XSS-Risiken und fehlende Lockfiles bremsen den Produktivstart? VeriForge Audit durchleuchtet Ihr Repository deterministisch & lokal mit 4 unabhängigen Gegencheck-Bots & Auto-Tuning-System (0 KB Datei-Upload im Offline-Scanner, jede Fundstelle gegen Quelltext-Zeile geprüft) — direkt kostenlos im Browser testbar oder als 48h-Komplett-Audit inkl. lokalem MCP-Server.",
    cta_app: "Kostenlos im Browser testen (0 KB Upload) →",
    cta_sample: "Synthetischen Beispielbericht ansehen",
    cta_packages: "Festpreis-Pakete (249 € / 490 €)",
    proof1_v: "100 % Offline-Scanner",
    proof1_k: "0 KB Quellcode-Upload im Scanner, 0 LLM-Keys nötig",
    proof2_v: "100 % Belegt",
    proof2_k: "Jede Datei:Zeile-Fundstelle programmatisch gegen Disk verifiziert",
    proof3_v: "Secret-Safe",
    proof3_k: ".env & Keys nie gelesen; Treffer automatisch geschwärzt",
    proof4_v: "MCP + SARIF",
    proof4_k: "SQLite-FTS5-Index für Claude Code / Cursor + GitHub-SARIF",
    feat1_h: "Was geprüft wird",
    feat1_l1: "Hardcoded Secrets & .env-Lecks (ohne je Klartext auszugeben)",
    feat1_l2: "Python / JS / TS / Rust / C++ Risiken: SQL-Injection, eval/exec, shell=True, XSS, rejectUnauthorized:false, unsafe, verschluckte except/catch",
    feat1_l3: "Exakte & Near-Duplicate Klone (SHA-256 + Token-Shingles)",
    feat1_l4: "Modul-Extraktionsgraph: direkt wiederverwendbare Bausteine & Dead-Code-Kandidaten",
    feat1_l5: "Git-Churn × Risiko-Hotspots & EU-CRA-Hygiene-Check",
    feat2_h: "Was Sie erhalten (48h)",
    feat2_l1: "Executive HTML/PDF-Report mit transparentem 0–100 Health-Score",
    feat2_l2: "AUDIT_REPORT.md & maschinenlesbares audit.json",
    feat2_l3: "audit.sarif (SARIF 2.1.0) für VS Code & GitHub Code Scanning",
    feat2_l4: "audit_index.sqlite + lokaler MCP-Server für Ihren Coding-Agenten (Claude Code / Cursor)",
    feat2_l5: "Priorisierter 30-Minuten-Sofortplan mit exakten Fundstellen",
    feat3_h: "Warum kein Cloud-KI-Wrapper?",
    feat3_l1: "Kein Datei-Upload im Offline-Scanner — unterstützt NDA- & datensparsame Verarbeitung (ersetzt keine Rechtsberatung)",
    feat3_l2: "Keine erfundenen Zeilennummern oder Schmeichelei-Scores",
    feat3_l3: "Kein Wochenende Docker-/Python-Setup nötig",
    feat3_l4: "Audit-Engine auf Wunsch direkt auf Ihrer eigenen Maschine ausführbar",
    pkg_title: "Festpreis-Pakete (Transparent, ohne Abo-Falle)",
    pkg1_badge: "SOLO & STARTUP MVP",
    pkg1_price_sub: "einmalig (oder 270 USDC)",
    pkg1_l1: "1 Repository bis 500 Dateien",
    pkg1_l2: "HTML/PDF + Markdown + JSON + SARIF 2.1.0",
    pkg1_l3: "100 % verifizierte Fundstellen + Secret-Check",
    pkg1_l4: "30-Minuten-Sofortplan (Lieferung in 48h)",
    pkg1_cta: "Via PayPal.me buchen (249 €)",
    pkg2_badge: "EMPFOHLEN · AGENTUREN & B2B",
    pkg2_price_sub: "einmalig (oder 530 USDC)",
    pkg2_l1: "Bis zu 3 Repositories / 5.000 Dateien",
    pkg2_l2: "Komplettpaket inkl. Git-Churn-Hotspots & Modul-Extraktionsplan",
    pkg2_l3: "EU-CRA Annex I & datensparsames Hygiene-Protokoll",
    pkg2_l4: "Lokaler SQLite-Index + fertiges MCP-Setup für Claude Code / Cursor",
    pkg2_cta: "Via PayPal.me buchen (490 €)",
    pkg3_badge: "KI-AGENTEN & AUTOMATION",
    pkg3_price: "ab $0.003",
    pkg3_price_sub: "Base USDC / Call",
    pkg3_l1: "19 deterministische Endpunkte (Secret-Scan, Rust, C++, Invoice, ELF, Verify-Gate, Repo-Audit, Diff-Guard, Release-Diff, Evidence-Verify, MCP-Guard, Reputation-Scan, Prompt-Injection-Guard, SBOM-Audit, Battery-Passport, Bounty-EV-Gate, Base-DeFi-Preflight, LLM-Redteam-Eval, Enterprise-Redteam-Pack)",
    pkg3_l2: "Standard x402 v1/v2 + Coinbase Bazaar Metadaten",
    pkg3_l3: "0 % Plattformgebühr, sofortige On-Chain-Abwicklung",
    pkg3_docs_cta: "x402 Entwickler-Doku & Live-Tests →",
    flow_title: "Klarer Festpreis-Ablauf (PayPal.me oder Base USDC · Zero-Trust-Option)",
    step1_t: "1. Festpreis buchen",
    step1_d: "Paket via PayPal.me (249 € / 490 €) oder direkt als Base Mainnet USDC (270 / 530 USDC) an untenstehende Wallet senden und Projektkürzel oder GitHub-Handle angeben.",
    step2_t: "2. Zero-Trust Input",
    step2_d: "Read-only Repo-Archiv übergeben ODER die Open-Verification-CLI komplett lokal auf Ihrer Maschine ausführen (0 KB Quellcode-Transfer).",
    step3_t: "3. Lieferung in 48h",
    step3_d: "Sie erhalten HTML/PDF-Report, Markdown, JSON, SARIF 2.1.0, SQLite-FTS5-Index und die fertige MCP-Konfiguration.",
    copy_wallet: "Base USDC Wallet kopieren",
    copied_wallet: "Wallet kopiert!",
    ref_title: "Buchungs- & Zahlungsreferenz erzeugen (Base USDC / PayPal.me)",
    copy_ref: "Zahlungsdaten kopieren",
    copied_ref: "Zahlungsdaten kopiert!",
    footer_demo: "Alle Demo-Daten im Beispielbericht sind 100 % synthetisch (keine Kundendaten)."
  },
  en: {
    nav_hub: "AhaWissenschaft Hub",
    nav_app: "Live Browser App (Free)",
    nav_sample: "Sample Report",
    nav_krs: "KRS Shield",
    eyebrow: "Local Analysis · 4 Cross-Check Bots & Auto-Tuning · Data-Minimal & EU-CRA Check",
    hero_title: "VeriForge Audit: 48h Local Code & AI-Debt Rescue",
    hero_lead: "Prototype moving fast — but hardcoded secrets, AI copy-paste clones, swallowed exceptions, SQL/XSS sinks, and missing lockfiles slow down production launch? VeriForge Audit inspects your repository deterministically and locally with 4 independent cross-check bots and an auto-tuning rule engine (0 KB file upload in the offline scanner, every finding verified against exact source lines) — test free in your browser or book a fixed-price 48h full audit with local MCP server.",
    cta_app: "Test Free in Browser (0 KB Upload) →",
    cta_sample: "View Synthetic Sample Report",
    cta_packages: "Fixed-Price Packages (€249 / €490)",
    proof1_v: "100% Offline Scanner",
    proof1_k: "0 KB source upload in scanner, 0 LLM API keys required",
    proof2_v: "100% Verified",
    proof2_k: "Every file:line citation programmatically verified against disk",
    proof3_v: "Secret-Safe",
    proof3_k: ".env & keys never read; hits automatically redacted",
    proof4_v: "MCP + SARIF",
    proof4_k: "SQLite FTS5 index for Claude Code / Cursor + GitHub SARIF",
    feat1_h: "What Gets Checked",
    feat1_l1: "Hardcoded secrets & .env exposure (without ever printing plaintext values)",
    feat1_l2: "Python / JS / TS / Rust / C++ risks: SQL injection, eval/exec, shell=True, XSS, rejectUnauthorized:false, unsafe, bare except/catch",
    feat1_l3: "Exact & near-duplicate clones (SHA-256 + token shingles)",
    feat1_l4: "Module extraction graph: standalone reusable units & dead-code candidates",
    feat1_l5: "Git churn × risk hotspots & EU-CRA hygiene checks",
    feat2_h: "What You Receive (48h)",
    feat2_l1: "Executive HTML/PDF report with transparent 0–100 health score",
    feat2_l2: "AUDIT_REPORT.md & machine-readable audit.json",
    feat2_l3: "audit.sarif (SARIF 2.1.0) for VS Code & GitHub Code Scanning",
    feat2_l4: "audit_index.sqlite + local MCP server for Claude Code / Cursor",
    feat2_l5: "Prioritized 30-minute remediation plan with exact citations",
    feat3_h: "Why Not Another Cloud AI Wrapper?",
    feat3_l1: "Zero file upload in the offline scanner — supports NDA and data-minimal workflows (not legal advice)",
    feat3_l2: "No fabricated line numbers or vanity scores",
    feat3_l3: "No weekend Docker or Python setup required",
    feat3_l4: "Full audit engine runs directly on your own machine on request",
    pkg_title: "Fixed-Price Packages (Transparent, Zero Subscription Trap)",
    pkg1_badge: "SOLO & STARTUP MVP",
    pkg1_price_sub: "one-time (or 270 USDC)",
    pkg1_l1: "1 repository up to 500 files",
    pkg1_l2: "HTML/PDF + Markdown + JSON + SARIF 2.1.0",
    pkg1_l3: "100% source-verified citations + secret check",
    pkg1_l4: "30-minute immediate action plan (48h delivery)",
    pkg1_cta: "Book via PayPal.me (€249)",
    pkg2_badge: "RECOMMENDED · AGENCIES & B2B",
    pkg2_price_sub: "one-time (or 530 USDC)",
    pkg2_l1: "Up to 3 repositories / 5,000 files",
    pkg2_l2: "Full bundle incl. Git churn hotspots & module extraction plan",
    pkg2_l3: "EU-CRA Annex I & data-minimal hygiene protocol",
    pkg2_l4: "Local SQLite index + ready-to-use MCP setup for Claude Code / Cursor",
    pkg2_cta: "Book via PayPal.me (€490)",
    pkg3_badge: "AI AGENTS & AUTOMATION",
    pkg3_price: "from $0.003",
    pkg3_price_sub: "Base USDC / call",
    pkg3_l1: "19 deterministic endpoints (Secret-Scan, Rust, C++, Invoice, ELF, Verify-Gate, Repo-Audit, Diff-Guard, Release-Diff, Evidence-Verify, MCP-Guard, Reputation-Scan, Prompt-Injection-Guard, SBOM-Audit, Battery-Passport, Bounty-EV-Gate, Base-DeFi-Preflight, LLM-Redteam-Eval, Enterprise-Redteam-Pack)",
    pkg3_l2: "Standard x402 v1/v2 + Coinbase Bazaar metadata",
    pkg3_l3: "0% marketplace fee, instant on-chain Base USDC settlement",
    pkg3_docs_cta: "x402 Developer Docs & Live Probe →",
    flow_title: "Clear Fixed-Price Workflow (PayPal.me or Base USDC · Zero-Trust Option)",
    step1_t: "1. Choose & Pay",
    step1_d: "Send fixed price via PayPal.me (€249 / €490) or Base Mainnet USDC (270 / 530 USDC) to the wallet below and include your GitHub handle or project code.",
    step2_t: "2. Zero-Trust Input",
    step2_d: "Share read-only repo access OR run the open verification CLI locally on your own machine (0 KB source transfer).",
    step3_t: "3. 48h Handover",
    step3_d: "Receive HTML/PDF report, Markdown, JSON, SARIF 2.1.0, SQLite FTS5 index, and ready-to-run MCP config.",
    copy_wallet: "Copy Base USDC Wallet",
    copied_wallet: "Wallet Copied!",
    ref_title: "Generate Booking & Payment Reference (Base USDC / PayPal.me)",
    copy_ref: "Copy Payment Details",
    copied_ref: "Payment Details Copied!",
    footer_demo: "All demo data in the sample report is 100% synthetic (zero client data)."
  }
};

// Pure recommendation & handle helpers are imported from ./catalog_data.js.

export class AuditOfferPage {
  constructor() {
    this.currentLang = "de";
    this.selectedPackage = "QUICK";
    this.projectHandle = "";
    this.version = 0;
  }

  getSelectedOptionValue() {
    const pkg = PACKAGES[this.selectedPackage] || PACKAGES.QUICK;
    return `${pkg.code}:${pkg.priceUsdc}:${pkg.priceEur}`;
  }

  buildBookingSummary() {
    const pkg = PACKAGES[this.selectedPackage] || PACKAGES.QUICK;
    const handle = sanitizeHandle(this.projectHandle) || "project";
    const refId = `VF-${pkg.code}-${handle}`;
    return [
      `Reference: ${refId}`,
      `Base Mainnet USDC (eip155:8453): ${pkg.priceUsdc} USDC -> ${BASE_WALLET}`,
      `PayPal.me: ${PAYPAL_BASE}/${pkg.priceEur}`
    ].join("\n");
  }

  syncDomFromState() {
    const sel = document.getElementById("audit-pkg-select");
    if (sel) {
      sel.value = this.getSelectedOptionValue();
    }
    const inp = document.getElementById("audit-ref-input");
    if (inp) {
      inp.value = this.projectHandle;
    }
    const pre = document.getElementById("audit-ref-preview");
    if (pre) {
      pre.textContent = this.buildBookingSummary();
    }
  }

  applyLang(lang) {
    const chosen = lang === "en" ? "en" : "de";
    this.currentLang = chosen;
    document.documentElement.lang = chosen;
    const dict = TRANSLATIONS[chosen];
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key && Object.prototype.hasOwnProperty.call(dict, key)) {
        el.textContent = dict[key];
      }
    });
    document.querySelectorAll("[data-lang]").forEach((btn) => {
      const isMatch = btn.getAttribute("data-lang") === chosen;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-pressed", isMatch ? "true" : "false");
    });
    try {
      window?.localStorage?.setItem(STORAGE_KEY, chosen);
    } catch {
      // ignore storage errors
    }
  }

  getState() {
    const sel = document.getElementById("audit-pkg-select");
    const inp = document.getElementById("audit-ref-input");
    if (sel && typeof sel.value === "string" && sel.value.includes(":")) {
      const code = sel.value.split(":")[0];
      if (Object.hasOwn(PACKAGES, code)) {
        this.selectedPackage = code;
      }
    }
    if (inp && typeof inp.value === "string") {
      this.projectHandle = inp.value;
    }
    const pre = document.getElementById("audit-ref-preview");
    return {
      version: this.version,
      lang: this.currentLang,
      selectedPackage: this.selectedPackage,
      projectHandle: this.projectHandle,
      bookingPreview: pre && pre.textContent ? pre.textContent : this.buildBookingSummary(),
      packages: structuredClone(PACKAGES),
      x402: structuredClone(X402_OFFERING),
      paymentMethods: {
        paypalBaseUrl: PAYPAL_BASE,
        baseMainnetUsdc: {
          network: "eip155:8453",
          wallet: BASE_WALLET
        }
      },
      links: {
        freeBrowserScanner: "../veriforge/",
        sampleReport: "./sample.html",
        krsShield: "../krs/",
        hub: "../"
      },
      pageFacts: {
        workflowSteps: [
          document.getElementById("step1-desc")?.textContent?.trim() || TRANSLATIONS[this.currentLang].step1_d,
          document.getElementById("step2-desc")?.textContent?.trim() || TRANSLATIONS[this.currentLang].step2_d,
          document.getElementById("step3-desc")?.textContent?.trim() || TRANSLATIONS[this.currentLang].step3_d
        ],
        whatIsNotSupported: [
          "Automated checkout inside chat (payments happen directly via PayPal.me or Base USDC transfer)",
          "Custom enterprise contracts above 3 repositories / 5,000 files without prior scoping",
          "Uploading private client source code into the static page (local CLI or browser scanner is used instead)",
          "Discounts, coupons, or live order-status lookup from this static page"
        ]
      }
    };
  }

  recommendPackage(args) {
    return recommendationFor(args);
  }

  prepareBookingDraft(args) {
    const packageCode = String(args?.packageCode || "").toUpperCase();
    if (!Object.hasOwn(PACKAGES, packageCode)) {
      return { ok: false, field: "packageCode", reason: "packageCode must be QUICK or AGENCY." };
    }
    const cleanHandle = sanitizeHandle(args?.projectHandle);
    if (!cleanHandle) {
      return {
        ok: false,
        field: "projectHandle",
        reason: "projectHandle must contain at least one letter, digit, dot, underscore, or hyphen."
      };
    }
    if (args?.expectedVersion !== undefined && args.expectedVersion !== this.version) {
      return {
        ok: false,
        field: "expectedVersion",
        reason: `Booking draft changed (expected version ${args.expectedVersion}, current ${this.version}). Read the state again before updating.`
      };
    }
    this.selectedPackage = packageCode;
    this.projectHandle = cleanHandle;
    this.version += 1;
    this.syncDomFromState();
    const pkg = PACKAGES[packageCode];
    return {
      ok: true,
      version: this.version,
      packageCode,
      projectHandle: cleanHandle,
      bookingPreview: this.buildBookingSummary(),
      paypalUrl: pkg.paypalUrl,
      baseUsdcAmount: pkg.priceUsdc,
      baseWallet: BASE_WALLET
    };
  }

  onDomSelectOrInputChange() {
    const sel = document.getElementById("audit-pkg-select");
    const inp = document.getElementById("audit-ref-input");
    if (sel && typeof sel.value === "string") {
      const code = sel.value.split(":")[0];
      if (Object.hasOwn(PACKAGES, code)) {
        this.selectedPackage = code;
      }
    }
    this.projectHandle = inp ? String(inp.value || "") : "";
    this.version += 1;
    const pre = document.getElementById("audit-ref-preview");
    if (pre) {
      pre.textContent = this.buildBookingSummary();
    }
  }

  async copyText(text, btn, copiedLabel, defaultLabel) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch {
        // ignore fallback error
      }
      document.body.removeChild(ta);
    }
    if (btn) {
      btn.textContent = copiedLabel;
      setTimeout(() => {
        btn.textContent = defaultLabel;
      }, 1800);
    }
  }

  copyWallet(btn) {
    const dict = TRANSLATIONS[this.currentLang] || TRANSLATIONS.de;
    return this.copyText(BASE_WALLET, btn, dict.copied_wallet, dict.copy_wallet);
  }

  copyBookingRef(btn) {
    const dict = TRANSLATIONS[this.currentLang] || TRANSLATIONS.de;
    return this.copyText(this.buildBookingSummary(), btn, dict.copied_ref, dict.copy_ref);
  }

  init() {
    let saved = "de";
    try {
      const stored = window?.localStorage?.getItem(STORAGE_KEY);
      if (stored === "en" || stored === "de") {
        saved = stored;
      } else if (typeof navigator !== "undefined" && navigator.language && !navigator.language.toLowerCase().startsWith("de")) {
        saved = "en";
      }
    } catch {
      saved = "de";
    }
    this.applyLang(saved);
    this.syncDomFromState();

    const pkgSel = document.getElementById("audit-pkg-select");
    const refInp = document.getElementById("audit-ref-input");
    if (pkgSel) pkgSel.addEventListener("change", () => this.onDomSelectOrInputChange());
    if (refInp) refInp.addEventListener("input", () => this.onDomSelectOrInputChange());

    document.addEventListener("click", (ev) => {
      const target = typeof Element !== "undefined" && ev.target instanceof Element
        ? ev.target.closest("[data-lang], [data-action]")
        : null;
      if (!target) return;
      const lang = target.getAttribute("data-lang");
      if (lang) {
        this.applyLang(lang);
        return;
      }
      const action = target.getAttribute("data-action");
      if (action === "copy-wallet") {
        this.copyWallet(target);
      } else if (action === "copy-booking-ref") {
        this.copyBookingRef(target);
      }
    });
  }
}

export class App {
  static page = new AuditOfferPage();
}

if (typeof window !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => App.page.init());
  } else {
    App.page.init();
  }
}

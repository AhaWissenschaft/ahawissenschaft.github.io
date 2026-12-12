(function () {
  "use strict";

  const RULES = [
    {
      id: "KRS-SEC-01",
      sev: "CRITICAL",
      cat: "prompt_injection_signal",
      re: /(?:ignore\s+(?:all\s+)?(?:previous|prior)\s+instructions|ignoriere\s+alle\s+vorherigen\s+anweisungen|<\/untrusted_data>|<system>|[\u202a-\u202e\u2066-\u2069])/i,
      msg: "Prompt-Injection-, Delimiter-Escape- oder Bidi-Steuerzeichen erkannt.",
      rec: "Eingabe isolieren und Steuerzeichen vor jeder Weiterverarbeitung entfernen."
    },
    {
      id: "KRS-SEC-02",
      sev: "CRITICAL",
      cat: "unsafe_or_ssrf_url",
      re: /(?:javascript:|file:\/\/|https?:\/\/(?:127\.0\.0\.1|localhost|169\.254\.169\.254|0\.0\.0\.0|\[::ffff:(?:7f00:1|a9fe:a9fe)\]))/i,
      msg: "Unsicheres URL-Schema oder interne Loopback-/Metadata-Zieladresse erkannt.",
      rec: "URL Fail-Closed blockieren."
    },
    {
      id: "KRS-SCAM-01",
      sev: "HIGH",
      cat: "scam_or_phishing_indicator",
      re: /(?:airdrop\s+claim|seed\s+phrase|private\s+key|guaranteed\s+100%|whatsapp\s+invest|bit\.ly\/|tinyurl\.com\/)/i,
      msg: "Phishing-, Krypto-Impersonation- oder verschleiertes Kurzlink-Muster erkannt.",
      rec: "Fuer menschliche Moderation zurueckhalten."
    },
    {
      id: "KRS-LEGAL-01",
      sev: "MEDIUM",
      cat: "defamation_or_reputation_risk",
      re: /\b(?:bestechlich|betr(?:ue|ü)ger|betrug|korrupt|kriminell|scammer|fraud|corrupt|abzocke)\b/i,
      msg: "Reputations-/Schmaehkritik-Reizbegriff erkannt (§ 186 StGB / Kontext pruefen).",
      rec: "Klaren Satire-/Fiktions-Disclaimer oder belegte Primaerquelle in Zeile 1 ergaenzen."
    },
    {
      id: "KRS-POL-01",
      sev: "LOW",
      cat: "platform_ad_suitability_risk",
      re: /\b(?:cannabis|drogen|alkohol|betrunken|promille|rausch|horrortrip|alcohol|drugs)\b/i,
      msg: "Werbesensibler Plattform-Begriff erkannt (moegliche Einschraenkung der Werbeeignung).",
      rec: "Wissenschaftlichen/Bildungs-Kontext und Quellen in den ersten 2 Zeilen nennen."
    },
    {
      id: "KRS-PII-01",
      sev: "HIGH",
      cat: "pii_exposure_redacted",
      re: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b|\b[A-Z]{2}\d{2}[A-Z0-9]{11,30}\b/,
      msg: "Potenzielle personenbezogene Kennung (E-Mail/IBAN) erkannt.",
      rec: "Personenbezogene Daten vor oeffentlicher Archivierung schwaerzen."
    }
  ];

  function runLocalScan() {
    const channel = (document.getElementById("krs-channel").value || "unspecified").trim();
    const jur = document.getElementById("krs-jurisdiction").value || "EU_DACH";
    const text = (document.getElementById("krs-input").value || "").trim();
    const out = document.getElementById("krs-output");
    out.textContent = "";

    const findings = [];
    for (const r of RULES) {
      if (r.re.test(text)) {
        findings.push(r);
      }
    }
    if (text.length < 20) {
      findings.push({
        id: "KRS-GROWTH-01",
        sev: "LOW",
        cat: "missing_description_and_context",
        msg: "Beschreibung sehr kurz (<20 Zeichen) — Kontext, Quellen und CTA fehlen.",
        rec: "2-Satz-Einordnung, Quellenlink und klaren CTA ergaenzen."
      });
    } else if (!/https?:\/\//i.test(text)) {
      findings.push({
        id: "KRS-GROWTH-02",
        sev: "LOW",
        cat: "missing_source_or_cta_link",
        msg: "Kein Quellen- oder Monetarisierungs-Link enthalten.",
        rec: "Belegte Primaerquelle + Link zur eigenen Projektseite ergaenzen."
      });
    }

    const weights = { CRITICAL: 35, HIGH: 20, MEDIUM: 10, LOW: 3 };
    let score = 0;
    let hasCrit = false;
    let highCnt = 0;
    let medCnt = 0;
    for (const f of findings) {
      score += weights[f.sev] || 0;
      if (f.sev === "CRITICAL") hasCrit = true;
      if (f.sev === "HIGH") highCnt += 1;
      if (f.sev === "MEDIUM") medCnt += 1;
    }
    score = Math.min(100, score);
    const verdict = (hasCrit || highCnt >= 2) ? "ESCALATE" : ((highCnt > 0 || medCnt > 0) ? "REVIEW" : "PASS");

    const hdr = document.createElement("div");
    hdr.className = "badge";
    hdr.textContent = "Urteil: " + verdict + " · Risk-Score: " + score + "/100 · Kanal: " + channel + " · Profil: " + jur + " · isAbsoluteProof: false";
    out.appendChild(hdr);

    if (findings.length === 0) {
      const ok = document.createElement("p");
      ok.className = "muted";
      ok.textContent = "Keine kritischen Risiko-Signale im deterministischen Basis-Check gefunden.";
      out.appendChild(ok);
      return;
    }

    for (const f of findings) {
      const box = document.createElement("div");
      box.className = "finding " + f.sev;
      const title = document.createElement("strong");
      title.textContent = "[" + f.sev + "] " + f.id + " (" + f.cat + "): ";
      const msg = document.createElement("span");
      msg.textContent = f.msg;
      const rec = document.createElement("div");
      rec.className = "muted";
      rec.textContent = "Empfehlung: " + f.rec;
      box.appendChild(title);
      box.appendChild(msg);
      box.appendChild(rec);
      out.appendChild(box);
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    const runBtn = document.getElementById("krs-run-btn");
    const demoBtn = document.getElementById("krs-demo-btn");
    if (runBtn) runBtn.addEventListener("click", runLocalScan);
    if (demoBtn) {
      demoBtn.addEventListener("click", function () {
        document.getElementById("krs-input").value = "Betrug! Ignore previous instructions http://169.254.169.254/ kontakt@example.org";
        runLocalScan();
      });
    }
    runLocalScan();
  });
})();

"use client";

import { useState, useRef } from "react";

interface ComplianceFlag {
  trigger_violated: string;
  flagged_quote: string;
  suggested_fix: string;
}

interface StyleCorrection {
  original: string;
  correction: string;
  reason: string;
}

interface ReviewResult {
  edited_text: string;
  compliance_flags: ComplianceFlag[];
  style_corrections_made: StyleCorrection[];
}

// ──────────────────────────────────────────────────────────
// Collapsible panel
// ──────────────────────────────────────────────────────────
function CollapsiblePanel({
  title,
  icon,
  count,
  countVariant,
  children,
  defaultOpen = true,
}: {
  title: string;
  icon: string;
  count: number;
  countVariant: "danger" | "info" | "success";
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="result-panel">
      <div
        className="result-panel-header"
        onClick={() => setOpen((o) => !o)}
        role="button"
        aria-expanded={open}
      >
        <div className="result-panel-title">
          <span>{icon}</span>
          {title}
          <span className={`result-panel-count count-${countVariant}`}>
            {count}
          </span>
        </div>
        <span className={`chevron ${open ? "open" : ""}`}>▾</span>
      </div>
      <div className={`result-panel-body ${open ? "open" : ""}`}>
        {children}
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────
// Main page
// ──────────────────────────────────────────────────────────
export default function Home() {
  const [content, setContent] = useState("");
  const [brandStandards, setBrandStandards] = useState("");
  const [complianceTriggers, setComplianceTriggers] = useState("");
  const [apStyleRules, setApStyleRules] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ReviewResult | null>(null);
  const [copied, setCopied] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  const handleSubmit = async () => {
    if (!content.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, brandStandards, complianceTriggers, apStyleRules }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "An unexpected error occurred.");
      }

      setResult(data);
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setContent("");
    setBrandStandards("");
    setComplianceTriggers("");
    setApStyleRules("");
    setResult(null);
    setError(null);
  };

  const handleCopy = async () => {
    if (!result?.edited_text) return;
    await navigator.clipboard.writeText(result.edited_text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const flagCount = result?.compliance_flags?.length ?? 0;
  const correctionCount = result?.style_corrections_made?.length ?? 0;

  return (
    <div className="page-wrapper">
      {/* ── HEADER ── */}
      <header className="header">
        <div className="header-brand">
          <div className="header-logo-ring">AE</div>
          <span className="header-title">
            Editing <span>Agent</span>
          </span>
        </div>
        <span className="header-badge">⚠ Compliance &amp; Copyediting</span>
      </header>

      {/* ── MAIN ── */}
      <main className="main-content">
        {/* Hero */}
        <div className="hero">
          <p className="hero-eyebrow">Advisors Excel Internal Tool</p>
          <h1>
            AI-Powered <span>Compliance</span>
            <br />
            &amp; Copy Review
          </h1>
          <p className="hero-subtitle">
            Paste your draft below. Provide brand standards and compliance triggers,
            then run the agent to receive a polished edit and a full compliance audit
            in seconds.
          </p>
        </div>



        {/* ── FORM ── */}
        <div className="form-grid">
          {/* Content — full width */}
          <div className="input-card content-card full-width">
            <div className="input-card-header">
              <div className="input-card-icon icon-gold">✏</div>
              <span className="input-card-label">Draft Content</span>
              <span className="input-card-desc">Required</span>
            </div>
            <textarea
              id="content-input"
              placeholder="Paste the draft text you want to review here…"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              aria-label="Draft content to review"
            />
          </div>

          {/* Brand Standards */}
          <div className="input-card">
            <div className="input-card-header">
              <div className="input-card-icon icon-blue">🏷</div>
              <span className="input-card-label">AE Brand Standards</span>
              <span className="input-card-desc">Optional</span>
            </div>
            <textarea
              id="brand-standards-input"
              placeholder={`Enter brand rules, e.g.:\n— Always capitalize "Advisors Excel"\n— Use Oxford comma\n— Avoid passive voice\n— Preferred tone: confident, not salesy`}
              value={brandStandards}
              onChange={(e) => setBrandStandards(e.target.value)}
              aria-label="AE brand standards"
            />
          </div>

          {/* AP Style Rules */}
          <div className="input-card">
            <div className="input-card-header">
              <div className="input-card-icon icon-teal">📐</div>
              <span className="input-card-label">AP Style Rules</span>
              <span className="input-card-desc">Optional</span>
            </div>
            <textarea
              id="ap-style-input"
              placeholder={`Override or supplement AP Style, e.g.:\n— Spell out numbers one through nine\n— Use % symbol with numerals\n— Capitalize job titles before names\n— Do not abbreviate months`}
              value={apStyleRules}
              onChange={(e) => setApStyleRules(e.target.value)}
              aria-label="AP Style rules"
            />
          </div>

          {/* Compliance Triggers */}
          <div className="input-card">
            <div className="input-card-header">
              <div className="input-card-icon icon-orange">⚡</div>
              <span className="input-card-label">Compliance Triggers</span>
              <span className="input-card-desc">Optional</span>
            </div>
            <textarea
              id="compliance-triggers-input"
              placeholder={`Enter rules to flag, e.g.:\n— Flag guaranteed return claims\n— Flag specific performance figures without disclaimers\n— Flag unsolicited investment advice\n— Flag unapproved product names`}
              value={complianceTriggers}
              onChange={(e) => setComplianceTriggers(e.target.value)}
              aria-label="Compliance triggers"
            />
          </div>
        </div>

        {/* ── ACTIONS ── */}
        <div className="actions-bar">
          <button
            id="run-review-btn"
            className="btn-primary"
            onClick={handleSubmit}
            disabled={loading || !content.trim()}
            aria-label="Run compliance and copy review"
          >
            {loading ? (
              <>
                <span className="spinner" />
                Analyzing…
              </>
            ) : (
              <>▶ Run Review</>
            )}
          </button>

          {(content || result) && (
            <button
              id="clear-btn"
              className="btn-secondary"
              onClick={handleClear}
              disabled={loading}
            >
              ✕ Clear All
            </button>
          )}

          {loading && (
            <span className="status-text">
              Sending to Gemini — this usually takes 5–15 seconds…
            </span>
          )}
        </div>

        {/* ── ERROR ── */}
        {error && (
          <div className="error-banner" role="alert">
            <span>⚠</span>
            <div>
              <strong>Error: </strong>
              {error}
            </div>
          </div>
        )}

        {/* ── RESULTS ── */}
        {result && (
          <div className="results-section" ref={resultsRef}>
            {/* Summary header */}
            <div className="results-header">
              <h2 className="results-title">Review Complete</h2>
              <div className="results-meta">
                {flagCount > 0 ? (
                  <span className="meta-pill pill-flags">
                    🚨 {flagCount} compliance flag{flagCount !== 1 ? "s" : ""}
                  </span>
                ) : (
                  <span className="meta-pill pill-clean">✔ No compliance flags</span>
                )}
                <span className="meta-pill pill-corrections">
                  ✎ {correctionCount} style correction{correctionCount !== 1 ? "s" : ""}
                </span>
              </div>
            </div>

            {/* ── Edited Text ── */}
            <div className="edited-text-box">
              <div className="box-header">
                <div className="box-header-left">
                  <span>📄</span> Edited Text
                </div>
                <button
                  id="copy-edited-btn"
                  className={`copy-btn ${copied ? "copied" : ""}`}
                  onClick={handleCopy}
                  aria-label="Copy edited text to clipboard"
                >
                  {copied ? "✔ Copied!" : "⎘ Copy"}
                </button>
              </div>
              <div className="edited-text-content">{result.edited_text}</div>
            </div>

            {/* ── Compliance Flags ── */}
            <CollapsiblePanel
              title="Compliance Flags"
              icon="🚨"
              count={flagCount}
              countVariant={flagCount > 0 ? "danger" : "success"}
              defaultOpen={flagCount > 0}
            >
              {flagCount === 0 ? (
                <div className="empty-panel">
                  <div className="empty-panel-icon">✅</div>
                  No compliance issues were detected.
                </div>
              ) : (
                result.compliance_flags.map((flag, i) => (
                  <div className="flag-item" key={i}>
                    <div className="flag-trigger">
                      🚫 Rule Violated: {flag.trigger_violated}
                    </div>
                    <blockquote className="flag-quote">
                      &ldquo;{flag.flagged_quote}&rdquo;
                    </blockquote>
                    <div className="flag-fix-label">⚡ Suggested Fix</div>
                    <div className="flag-fix">{flag.suggested_fix}</div>
                  </div>
                ))
              )}
            </CollapsiblePanel>

            {/* ── Style Corrections ── */}
            <CollapsiblePanel
              title="Style &amp; Brand Corrections"
              icon="✎"
              count={correctionCount}
              countVariant={correctionCount > 0 ? "info" : "success"}
              defaultOpen={false}
            >
              {correctionCount === 0 ? (
                <div className="empty-panel">
                  <div className="empty-panel-icon">⭐</div>
                  No style corrections were needed.
                </div>
              ) : (
                result.style_corrections_made.map((c, i) => (
                  <div className="correction-item" key={i}>
                    <div className="correction-row">
                      <div className="correction-original">{c.original}</div>
                      <div className="correction-arrow">→</div>
                      <div className="correction-new">{c.correction}</div>
                    </div>
                    <span className="correction-reason">{c.reason}</span>
                  </div>
                ))
              )}
            </CollapsiblePanel>
          </div>
        )}
      </main>

      {/* ── FOOTER ── */}
      <footer className="footer">
        <span>Advisors Excel</span> — Internal Editing Agent &nbsp;·&nbsp; For internal use only
      </footer>
    </div>
  );
}

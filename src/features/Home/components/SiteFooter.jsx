import React from "react";
import { Link } from "react-router-dom";

const columns = [
  {
    title: "Company",
    links: [
      ["About", "/about"],
      ["Features", "/features"],
      ["Pricing", "/#pricing"],
      ["Contact", "/demo"],
    ],
  },
  {
    title: "Product",
    links: [
      ["HRMS software", "/hrms-software"],
      ["Get started", "/signup"],
      ["Book a demo", "/demo"],
    ],
  },
  {
    title: "Resources",
    links: [
      ["Help center", "/help-center"],
      ["FAQs", "/help-center"],
      ["Blog", "/blog"],
    ],
  },
  {
    title: "Legal",
    links: [
      ["Privacy policy", "/privacy"],
      ["Terms", "/terms"],
      ["Cookie policy", "/cookies"],
    ],
  },
];

const footerCss = `
  .site-footer-grid{display:grid;grid-template-columns:1.5fr repeat(4,minmax(0,1fr));gap:28px;padding:34px 0;border-bottom:1px solid rgba(255,255,255,.06)}
  .site-footer-brand{min-width:0}
  .site-footer-column-title{font-size:10px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.42);margin:0 0 16px}
  .site-footer-link{font-size:13px;color:#8290a5;text-decoration:none;transition:color .15s}
  .site-footer-link:hover{color:#fff}
  .site-footer-bottom{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:16px 0 20px;color:#8290a5;font-size:12px}
  .site-footer-compact{justify-content:center;text-align:center;padding:20px 0;flex-direction:column;gap:6px}
  .site-footer-bottom p{margin:0;line-height:1.6}
  .site-footer-attribution strong{color:#c4ccd7;font-weight:600}
  .site-footer-legal{display:flex;gap:18px;flex-wrap:wrap}
  @media(max-width:850px){.site-footer-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}.site-footer-brand{grid-column:1/-1}}
  @media(max-width:520px){.site-footer-grid{gap:20px;padding:28px 0}.site-footer-bottom{align-items:flex-start;flex-direction:column}.site-footer-legal{gap:14px}}
`;

export default function SiteFooter({ variant = "compact" }) {
  const year = new Date().getFullYear();
  const full = variant === "full";

  return (
    <footer style={{ background: "linear-gradient(180deg,#09101f 0%,#060c18 100%)", color: "#8290a5" }}>
      <style>{footerCss}</style>
      <div style={{ height: 1, background: "linear-gradient(90deg,transparent,rgba(255,107,53,.5) 30%,rgba(0,194,168,.4) 70%,transparent)" }} />
      <div style={{ maxWidth: 1600, margin: "0 auto", padding: full ? "0 40px" : "0 24px" }}>
        {full && (
          <div className="site-footer-grid">
            <div className="site-footer-brand">
              <Link to="/" aria-label="SamayaHR home" style={{ display: "inline-block", marginBottom: 10 }}>
                <img src="/SamayaHR.png" alt="SamayaHR" style={{ height: 64, maxWidth: 220, objectFit: "contain", objectPosition: "left", mixBlendMode: "screen", display: "block" }} />
              </Link>
              <p style={{ fontSize: 12.5, color: "#8290a5", lineHeight: 1.7, margin: "0 0 12px", maxWidth: 230 }}>
                HR management and employee workflows for growing teams.
              </p>
              <span style={{ display: "inline-flex", alignItems: "center", padding: "4px 10px", borderRadius: 99, background: "rgba(255,107,53,.07)", border: "1px solid rgba(255,107,53,.15)", color: "#FF6B35", fontSize: 11, fontWeight: 700 }}>
                Made in India
              </span>
            </div>
            {columns.map((column) => (
              <nav key={column.title} aria-label={`${column.title} links`}>
                <h2 className="site-footer-column-title">{column.title}</h2>
                <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 12 }}>
                  {column.links.map(([label, href]) => (
                    <li key={label}><Link className="site-footer-link" to={href}>{label}</Link></li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        )}
        <div className={`site-footer-bottom${full ? "" : " site-footer-compact"}`}>
          <p>&copy; {year} SamayaHR. All rights reserved.</p>
          <p className="site-footer-attribution">SamayaHR is a SaaS product developed by <strong>UnseenSamaya</strong>.</p>
          {full && (
            <nav className="site-footer-legal" aria-label="Legal links">
              <Link className="site-footer-link" to="/privacy">Privacy</Link>
              <Link className="site-footer-link" to="/terms">Terms</Link>
              <Link className="site-footer-link" to="/cookies">Cookies</Link>
            </nav>
          )}
        </div>
      </div>
    </footer>
  );
}
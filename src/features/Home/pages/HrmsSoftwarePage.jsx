import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';

const pageUrl = 'https://samayahr.in/hrms-software';
const pageDescription = 'Explore SamayaHR, an HRMS solution designed to simplify employee management and HR operations for businesses.';

const pageStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800;900&family=DM+Sans:wght@400;500;600;700&display=swap');
  .hrms-page{font-family:'DM Sans',sans-serif;background:#F7F8FA;color:#0D1F2D;min-height:100vh}
  .hrms-page h1,.hrms-page h2,.hrms-page h3,.hrms-brand{font-family:'Sora',sans-serif}
  .hrms-nav{max-width:1200px;margin:0 auto;padding:0 24px;min-height:68px;display:flex;align-items:center;justify-content:space-between;gap:20px}
  .hrms-navlinks{display:flex;align-items:center;gap:22px;flex-wrap:wrap}
  .hrms-main{max-width:1120px;margin:0 auto;padding:0 24px}
  .hrms-hero{padding:76px 0 64px;text-align:center;background:linear-gradient(160deg,#fff 0%,#fff8f5 100%)}
  .hrms-hero-inner{max-width:820px;margin:0 auto}
  .hrms-kicker{display:inline-flex;border-radius:999px;padding:6px 14px;color:#FF6B35;background:rgba(255,107,53,.08);border:1px solid rgba(255,107,53,.2);font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase}
  .hrms-section{padding:58px 0}
  .hrms-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
  .hrms-card{background:#fff;border:1px solid #eceff2;border-radius:18px;padding:26px}
  .hrms-card h3{margin:0 0 10px;font-size:19px;line-height:1.35}
  .hrms-card p,.hrms-copy{color:#596575;line-height:1.75;margin:0}
  .hrms-title{font-size:clamp(2rem,5vw,3.25rem);line-height:1.12;letter-spacing:-.035em;margin:20px 0;color:#0D1F2D}
  .hrms-subtitle{font-size:clamp(1.5rem,3.3vw,2rem);line-height:1.25;margin:0 0 14px;color:#0D1F2D}
  .hrms-button{display:inline-flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#FF6B35,#FF5722);color:#fff;text-decoration:none;font-weight:700;border-radius:12px;padding:13px 22px;box-shadow:0 4px 20px rgba(255,107,53,.22)}
  .hrms-inline-link{color:#e95424;font-weight:700;text-underline-offset:3px}
  .hrms-faq details{background:#fff;border:1px solid #eceff2;border-radius:14px;padding:18px 20px}
  .hrms-faq details+details{margin-top:12px}
  .hrms-faq summary{font-weight:700;cursor:pointer;line-height:1.5}
  .hrms-faq details p{margin:12px 0 0;color:#596575;line-height:1.7}
  @media(max-width:700px){.hrms-nav{padding:14px 20px;align-items:flex-start}.hrms-navlinks{gap:12px;justify-content:flex-end;font-size:13px}.hrms-main{padding:0 20px}.hrms-hero{padding:58px 0 48px}.hrms-section{padding:42px 0}.hrms-grid{grid-template-columns:1fr}.hrms-card{padding:22px}}
`;

function setMeta(selector, createElement, attributes, value) {
  let element = document.head.querySelector(selector);
  const created = !element;
  if (!element) {
    element = document.createElement(createElement);
    Object.entries(attributes).forEach(([name, attributeValue]) => element.setAttribute(name, attributeValue));
    document.head.appendChild(element);
  }
  const valueAttribute = createElement === 'link' ? 'href' : 'content';
  const previousValue = element.getAttribute(valueAttribute);
  element.setAttribute(valueAttribute, value);
  return () => {
    if (created) element.remove();
    else element.setAttribute(valueAttribute, previousValue);
  };
}

export default function HrmsSoftwarePage() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'HRMS Software for Employee Management | SamayaHR';
    const restore = [
      setMeta('meta[name="description"]', 'meta', { name: 'description' }, pageDescription),
      setMeta('link[rel="canonical"]', 'link', { rel: 'canonical' }, pageUrl),
      setMeta('meta[property="og:title"]', 'meta', { property: 'og:title' }, 'HRMS Software for Employee Management | SamayaHR'),
      setMeta('meta[property="og:description"]', 'meta', { property: 'og:description' }, pageDescription),
      setMeta('meta[property="og:url"]', 'meta', { property: 'og:url' }, pageUrl),
      setMeta('meta[property="og:type"]', 'meta', { property: 'og:type' }, 'website'),
      setMeta('meta[property="og:image"]', 'meta', { property: 'og:image' }, 'https://samayahr.in/assets/homepage/samayahr_hero_wide.jpg'),
    ];
    return () => {
      document.title = previousTitle;
      restore.reverse().forEach((restoreMeta) => restoreMeta());
    };
  }, []);

  return (
    <div className="hrms-page">
      <style>{pageStyles}</style>
      <header style={{ background: '#fff', borderBottom: '1px solid #eceff2', boxShadow: '0 1px 8px rgba(0,0,0,.04)' }}>
        <nav className="hrms-nav" aria-label="Main navigation">
          <Link to="/" className="hrms-brand" style={{ fontWeight: 900, fontSize: 21, color: '#0D1F2D', textDecoration: 'none' }}>
            Samaya<span style={{ color: '#FF6B35' }}>HR</span>
          </Link>
          <div className="hrms-navlinks">
            <Link to="/" style={{ color: '#596575', textDecoration: 'none', fontWeight: 600 }}>Home</Link>
            <Link to="/features" style={{ color: '#596575', textDecoration: 'none', fontWeight: 600 }}>Features</Link>
            <Link to="/demo" className="hrms-button" style={{ padding: '10px 16px' }}>Book a demo</Link>
          </div>
        </nav>
      </header>

      <main>
        <section className="hrms-hero">
          <div className="hrms-main hrms-hero-inner">
            <span className="hrms-kicker">HRMS software</span>
            <h1 className="hrms-title">HRMS Software for Simplified Employee Management</h1>
            <p className="hrms-copy" style={{ fontSize: 17, maxWidth: 700, margin: '0 auto 26px' }}>
              SamayaHR is an HR management system designed to bring employee information and everyday HR workflows together. It aims to simplify employee management and HR operations for businesses, with tools for attendance and related people processes.
            </p>
            <Link to="/features" className="hrms-button">Explore SamayaHR features</Link>
          </div>
        </section>

        <div className="hrms-main">
          <section className="hrms-section" aria-labelledby="what-is-hrms">
            <h2 className="hrms-subtitle" id="what-is-hrms">What is HRMS Software?</h2>
            <p className="hrms-copy">
              HRMS (Human Resource Management System) software helps an organization manage employee information and coordinate common HR processes in one digital workspace. Depending on the tools enabled for a business, an HRMS can support employee records, attendance management, and other HR operations. SamayaHR brings these employee-management workflows into a shared platform, with access based on each workspace's configuration.
            </p>
          </section>

          <section className="hrms-section" style={{ paddingTop: 8 }} aria-label="SamayaHR HRMS areas">
            <div className="hrms-grid">
              <article className="hrms-card">
                <h2 className="hrms-subtitle" style={{ fontSize: 22 }} id="employee-management">Employee Management</h2>
                <p>Keep employee profiles and work information organized, including team details and relevant documents. A consistent employee record can make everyday people administration easier to follow.</p>
                <p style={{ marginTop: 12 }}><Link className="hrms-inline-link" to="/features/employee-dashboard">Explore employee management</Link></p>
              </article>
              <article className="hrms-card">
                <h2 className="hrms-subtitle" style={{ fontSize: 22 }} id="hr-operations">HR Operations</h2>
                <p>Coordinate recurring HR tasks and employee requests in a more consistent way. SamayaHR includes HR workflow areas such as leave and payroll tasks; the exact actions available depend on your organization's setup and access.</p>
                <p style={{ marginTop: 12 }}><Link className="hrms-inline-link" to="/features">View platform features</Link></p>
              </article>
              <article className="hrms-card">
                <h2 className="hrms-subtitle" style={{ fontSize: 22 }} id="attendance-management">Attendance Management</h2>
                <p>Review attendance information such as check-in and check-out records, and support attendance-related processes from the HR workspace. Attendance options can vary with configuration and enabled tools.</p>
                <p style={{ marginTop: 12 }}><Link className="hrms-inline-link" to="/features/attendance">Explore attendance</Link></p>
              </article>
              <article className="hrms-card">
                <h2 className="hrms-subtitle" style={{ fontSize: 22 }}>Benefits of Using SamayaHR</h2>
                <ul className="hrms-copy" style={{ paddingLeft: 20, margin: 0 }}>
                  <li>Keep employee information in a more organized workspace.</li>
                  <li>Bring common HR operations and employee workflows together.</li>
                  <li>Make attendance information easier for authorized users to review.</li>
                  <li>Use a shared view of people processes across a growing team.</li>
                </ul>
              </article>
            </div>
          </section>

          <section className="hrms-section hrms-faq" aria-labelledby="hrms-faq-heading">
            <h2 className="hrms-subtitle" id="hrms-faq-heading">Frequently Asked Questions</h2>
            <details>
              <summary>What does HRMS stand for?</summary>
              <p>HRMS stands for Human Resource Management System. It is software organizations use to organize employee information and support HR processes.</p>
            </details>
            <details>
              <summary>How can SamayaHR help with employee management?</summary>
              <p>SamayaHR provides a workspace for employee records and related HR workflows. The tools visible to each person depend on their organization's configuration and permissions.</p>
            </details>
            <details>
              <summary>Can SamayaHR support attendance management?</summary>
              <p>SamayaHR includes attendance-related tools and information. Available attendance actions depend on the workspace setup and enabled features.</p>
            </details>
            <details>
              <summary>How can I learn which features are available for my business?</summary>
              <p>See the <Link className="hrms-inline-link" to="/features">features overview</Link> or <Link className="hrms-inline-link" to="/demo">contact the SamayaHR team for a product walkthrough</Link>.</p>
            </details>
          </section>

          <section className="hrms-section" style={{ paddingTop: 8, textAlign: 'center' }}>
            <h2 className="hrms-subtitle">Explore HR management with SamayaHR</h2>
            <p className="hrms-copy" style={{ marginBottom: 20 }}>Learn more about the platform and its approach to employee management and workforce workflows.</p>
            <Link to="/" className="hrms-inline-link">Visit the SamayaHR homepage</Link>
          </section>
        </div>
      </main>

      <footer style={{ background: '#080e1a', padding: '24px', textAlign: 'center', fontSize: 13, color: '#a8b0bd' }}>
        <Link to="/" style={{ color: '#fff', textDecoration: 'none', fontWeight: 700 }}>SamayaHR</Link>
        <span> · HRMS and employee management</span>
      </footer>
    </div>
  );
}

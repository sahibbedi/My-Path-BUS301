import { useMemo, useState } from "react";
import {
  ArrowRight, ArrowUpRight, BadgeCheck, BriefcaseBusiness, CalendarDays, Check,
  ChevronDown, ChevronRight, CircleHelp, Eye, FileText, GraduationCap,
  LockKeyhole, Plus, ShieldCheck, Sparkles, Target, TrendingUp, X,
} from "lucide-react";
import "./_group.css";

type Course = { code: string; name: string; credits: number; tag: string; tint: string; rationale: string };
type TimelineItem = { date: string; month: string; title: string; subtitle: string; type: string; icon: "calendar" | "briefcase" | "verify" };

const courses: Course[] = [
  { code: "FIN 412", name: "Predictive Modeling", credits: 3, tag: "DATA & DECISION SCIENCE", tint: "teal", rationale: "Builds on your finance foundation and develops analytical fluency for strategy consulting. Recommended based on your stated career focus; prerequisites and availability are illustrative and should be confirmed with an advisor." },
  { code: "BADM 350", name: "Strategy", credits: 3, tag: "STRATEGIC THINKING", tint: "orange", rationale: "Pairs quantitative analysis with structured problem solving—skills that map to consulting case work. Illustrative recommendation only; confirm eligibility with your academic advisor." },
];

const timeline: TimelineItem[] = [
  { date: "OCT 14", month: "FALL 2026", title: "Midpoint Presentation Review", subtitle: "Gies Disruption Lab · Project checkpoint", type: "PROJECT", icon: "calendar" },
  { date: "NOV 06", month: "FALL 2026", title: "Handshake Career Fair Registration", subtitle: "Spring recruiting · Registration window", type: "CAREER", icon: "briefcase" },
  { date: "JAN 19", month: "SPRING 2027", title: "Transcript Milestone Verification", subtitle: "Experiential learning · Credit documentation", type: "MILESTONE", icon: "verify" },
];

export function Intelligence() {
  const [selectedCourses, setSelectedCourses] = useState<string[]>(["FIN 412", "BADM 350"]);
  const [savedRoles, setSavedRoles] = useState<string[]>([]);
  const [publicView, setPublicView] = useState(true);
  const [modal, setModal] = useState<TimelineItem | null>(null);
  const [portfolioTitle, setPortfolioTitle] = useState("Market entry analysis");
  const [portfolioSummary, setPortfolioSummary] = useState("A client-ready recommendation grounded in market sizing, competitor research, and financial scenarios.");
  const [activeTab, setActiveTab] = useState<"portfolio" | "transcript">("portfolio");
  const selectedCreditCount = useMemo(() => courses.filter((course) => selectedCourses.includes(course.code)).reduce((sum, course) => sum + course.credits, 0), [selectedCourses]);

  const toggleCourse = (code: string) => setSelectedCourses((current) => current.includes(code) ? current.filter((item) => item !== code) : [...current, code]);
  const toggleRole = (role: string) => setSavedRoles((current) => current.includes(role) ? current.filter((item) => item !== role) : [...current, role]);
  const closeModal = () => setModal(null);

  return (
    <div className="mpi">
      <header className="mpi-header">
        <div className="mpi-brand">
          <div className="mpi-illinois-mark"><span>I</span></div>
          <div className="mpi-brand-text"><strong>My Path <i>|</i> AI Progress &amp; Degree Intelligence</strong><small>UNIVERSITY OF ILLINOIS URBANA-CHAMPAIGN</small></div>
        </div>
        <div className="mpi-header-tools">
          <div className="mpi-preview-pill"><span /> PREVIEW DATA</div>
          <button className="mpi-help" onClick={() => setModal({ date: "ABOUT", month: "MY PATH", title: "A clearer view of your next steps", subtitle: "This student command center is a local visual prototype. Academic recommendations and timelines are illustrative.", type: "PREVIEW", icon: "verify" })}><CircleHelp size={14} /> How it works</button>
          <div className="mpi-user"><span className="mpi-avatar">SB</span><span className="mpi-user-copy"><b>Sahib B.</b><small>Finance &amp; Accountancy</small></span><ChevronDown size={14} /></div>
        </div>
      </header>

      <main className="mpi-page">
        <div className="mpi-intro-row">
          <div><div className="mpi-overline"><span /> YOUR ACADEMIC &amp; CAREER COMPASS</div><h1>Progress, with a purpose.</h1><p>See where you stand—and make your next move count.</p></div>
          <div className="mpi-term-switch"><span className="mpi-term-label">PLANNING FOR</span><button onClick={() => setModal({ date: "TERM", month: "PLANNER PREVIEW", title: "Spring 2027", subtitle: "Term selection is shown as a local prototype control.", type: "PREVIEW", icon: "calendar" })}>Spring 2027 <ChevronDown size={13} /></button></div>
        </div>

        <section className="mpi-metrics">
          <div className="mpi-degree">
            <div className="mpi-metric-head"><span className="mpi-metric-icon"><GraduationCap size={16} /></span><span className="mpi-metric-label">Degree Progression:</span><span className="mpi-metric-context">ILLUSTRATIVE PLAN</span></div>
            <div className="mpi-degree-summary"><strong>68<span>%</span></strong><span className="mpi-completed"><span /> Completed</span><span className="mpi-degree-caption">of degree requirements</span></div>
            <div className="mpi-progress" role="img" aria-label="68 percent completed: General Education 22 percent, Core Major 34 percent, Electives 12 percent">
              <span className="mpi-progress-segment gened" style={{ width: "22%" }} /><span className="mpi-progress-segment core" style={{ width: "34%" }} /><span className="mpi-progress-segment elective" style={{ width: "12%" }} /><span className="mpi-progress-remaining" />
            </div>
            <div className="mpi-progress-legend"><span><i className="dot-navy" /> General Ed <b>22%</b></span><span><i className="dot-orange" /> Core Major <b>34%</b></span><span><i className="dot-teal" /> Electives <b>12%</b></span></div>
          </div>
          <div className="mpi-metric-divider" />
          <div className="mpi-experience">
            <div className="mpi-metric-head"><span className="mpi-metric-icon teal-icon"><Target size={15} /></span><span className="mpi-metric-label">Experiential Credits:</span><span className="mpi-metric-context">TRACKING PREVIEW</span></div>
            <div className="mpi-experience-total"><strong>14<span>/18</span></strong><span className="mpi-unit-label">Units</span><span>toward experiential learning</span></div>
            <div className="mpi-credit-bar"><span style={{ width: "77.78%" }} /></div>
            <div className="mpi-credit-breakdown"><span>Leadership <b>4</b></span><span>Micro-internships <b>4</b></span><span>Project deliverables <b>6</b></span></div>
          </div>
          <div className="mpi-metric-right"><span className="mpi-metric-watermark">I</span><div className="mpi-quarter">FALL 2026 <span>→</span> SPRING 2027</div><strong>Built around<br />where you want to go.</strong><span className="mpi-metric-right-foot"><Sparkles size={12} /> Plan · reflect · move forward</span></div>
        </section>

        <div className="mpi-content-grid">
          <div className="mpi-left-content">
            <section className="mpi-card mpi-planner">
              <div className="mpi-card-heading">
                <div className="mpi-heading-icon"><Sparkles size={16} /></div>
                <div className="mpi-title-stack"><span className="mpi-section-kicker">PLAN WITH PURPOSE</span><h2>Algorithmic Matching &amp; Recommendations Engine</h2></div>
                <span className="mpi-preview-chip"><Sparkles size={10} /> AI PREVIEW</span>
              </div>
              <div className="mpi-planner-subhead"><div><h3>AI Smart Path &amp; Course Suggestions</h3><p>Spring 2027 planner <span>·</span> aligned to your strategy consulting focus</p></div><div className="mpi-credit-selected"><strong>{selectedCreditCount}</strong><span>selected credits</span></div></div>
              <div className="mpi-recommendation-note"><span className="mpi-note-icon"><TrendingUp size={13} /></span><span><b>A path taking shape</b> Suggested courses complement your Finance &amp; Accountancy foundation with strategic and analytical practice.</span><span className="mpi-illustrative">Illustrative</span></div>
              <div className="mpi-course-list">{courses.map((course) => {
                const selected = selectedCourses.includes(course.code);
                return <article className={`mpi-course ${selected ? "is-selected" : ""}`} key={course.code}>
                  <div className={`mpi-course-symbol ${course.tint}`}>{course.tint === "teal" ? <TrendingUp size={14} /> : <Target size={14} />}</div>
                  <div className="mpi-course-main"><div className="mpi-course-topline"><span className="mpi-course-code">{course.code}</span><span className="mpi-course-tag">{course.tag}</span></div><h4>{course.name}</h4><p><span className="mpi-prereq-dot" /> Builds on completed finance foundations <button onClick={() => setModal({ date: "RATIONALE", month: `${course.code} · SPRING 2027`, title: "Why this course is suggested", subtitle: course.rationale, type: "RECOMMENDATION RATIONALE", icon: "verify" })}>Why this fits <ArrowRight size={11} /></button></p></div>
                  <div className="mpi-course-action"><span>{course.credits} credits</span><button className={`mpi-add-button ${selected ? "added" : ""}`} onClick={() => toggleCourse(course.code)} aria-label={selected ? `Remove ${course.code} from plan` : `Add ${course.code} to plan`}>{selected ? <><Check size={12} /> Added</> : <><Plus size={12} /> Add</>}</button></div>
                </article>;
              })}</div>
              <div className="mpi-plan-footer"><span><ShieldCheck size={13} /> Recommendations are illustrative—not verified academic advice.</span><button onClick={() => setModal({ date: "PLANNER", month: "SPRING 2027", title: "Your semester plan", subtitle: `${selectedCreditCount} illustrative credits selected. Confirm course availability, prerequisites, and degree requirements with your academic advisor.`, type: "LOCAL PLAN PREVIEW", icon: "calendar" })}>Review semester plan <ArrowRight size={13} /></button></div>
            </section>

            <section className="mpi-card mpi-matching">
              <div className="mpi-match-heading">
                <div className="mpi-heading-icon teal"><Target size={15} /></div>
                <div className="mpi-title-stack"><span className="mpi-section-kicker">YOUR EXPERIENCE, CONNECTED</span><h2>AI Experience &amp; Skill Matching</h2></div>
                <button className="mpi-more-link" onClick={() => setModal({ date: "MATCHING", month: "ROLE DISCOVERY PREVIEW", title: "Experience that builds toward your goal", subtitle: "Explore illustrative student experiences matched to a Strategy Consulting career focus. Nothing is submitted or matched against live opportunities.", type: "LOCAL PREVIEW", icon: "briefcase" })}>Explore matches <ArrowRight size={12} /></button>
              </div>
              <div className="mpi-target-row"><span className="mpi-target-icon"><Target size={13} /></span><span>Target role</span><b>Strategy Consulting</b><button onClick={() => setModal({ date: "FOCUS", month: "CAREER FOCUS", title: "Strategy Consulting", subtitle: "This focus informs local recommendations in the prototype. You can explore alternate career directions in a future view.", type: "PREVIEW SETTING", icon: "briefcase" })}>Edit</button></div>
              <div className="mpi-match-sentence"><span className="mpi-match-accent" /><p>Based on your target role in Strategy Consulting, recommended involvement: <strong>EntreCORPS Project Lead or Venture Capital Analyst</strong></p></div>
              <div className="mpi-role-cards">
                <article className={`mpi-role-card ${savedRoles.includes("EntreCORPS Project Lead") ? "saved" : ""}`}><div className="mpi-role-top"><span className="mpi-role-mark entre">E</span><span className="mpi-match-score"><span /> STRONG FIT</span><button className="mpi-save" onClick={() => toggleRole("EntreCORPS Project Lead")}>{savedRoles.includes("EntreCORPS Project Lead") ? <Check size={12} /> : <Plus size={12} />}{savedRoles.includes("EntreCORPS Project Lead") ? "Saved" : "Save"}</button></div><h4>EntreCORPS Project Lead</h4><p>Lead a student team through a real client challenge, from discovery to recommendation.</p><div className="mpi-skill-tags"><span>Client strategy</span><span>Leadership</span><span>Presentation</span></div></article>
                <article className={`mpi-role-card ${savedRoles.includes("Venture Capital Analyst") ? "saved" : ""}`}><div className="mpi-role-top"><span className="mpi-role-mark vc">VC</span><span className="mpi-match-score"><span /> SKILL BUILDER</span><button className="mpi-save" onClick={() => toggleRole("Venture Capital Analyst")}>{savedRoles.includes("Venture Capital Analyst") ? <Check size={12} /> : <Plus size={12} />}{savedRoles.includes("Venture Capital Analyst") ? "Saved" : "Save"}</button></div><h4>Venture Capital Analyst</h4><p>Research emerging markets and assess early-stage company opportunities.</p><div className="mpi-skill-tags"><span>Due diligence</span><span>Market sizing</span><span>Modeling</span></div></article>
              </div>
            </section>
          </div>

          <aside className="mpi-right-rail">
          <section className="mpi-card mpi-portfolio">
            <div className="mpi-portfolio-head"><div className="mpi-portfolio-brand"><span className="mpi-portfolio-icon"><FileText size={14} /></span><span><span className="mpi-section-kicker">YOUR WORK, WELL TOLD</span><h2>E-Portfolio &amp; Alternative Transcripts</h2></span></div><button className="mpi-portfolio-menu" aria-label="Portfolio options" onClick={() => setActiveTab(activeTab === "portfolio" ? "transcript" : "portfolio")}><ChevronDown size={14} /></button></div>
            <div className="mpi-tabbar"><button className={activeTab === "portfolio" ? "active" : ""} onClick={() => setActiveTab("portfolio")}>Portfolio preview</button><button className={activeTab === "transcript" ? "active" : ""} onClick={() => setActiveTab("transcript")}>Alt. transcript</button></div>
            <div className="mpi-view-toggle"><span><Eye size={12} /> Living E-Portfolio Preview</span><button className={`mpi-toggle ${publicView ? "on" : ""}`} role="switch" aria-checked={publicView} onClick={() => setPublicView(!publicView)}><i /></button><span className={publicView ? "mode-active" : ""}>Public Recruiter View</span><span className="mpi-toggle-divider">|</span><span className={!publicView ? "mode-active" : ""}>Private Draft</span></div>
            {publicView ? <div className="mpi-public-preview">
              <div className="mpi-portfolio-cover"><span className="mpi-cover-kicker">{activeTab === "portfolio" ? "SELECTED WORK · FINANCE & STRATEGY" : "ALTERNATIVE TRANSCRIPT · EXPERIENCE"}</span><div className="mpi-cover-art"><span className="mpi-orbit orbit-a" /><span className="mpi-orbit orbit-b" /><span className="mpi-cover-bars"><i /><i /><i /><i /><i /></span><span className="mpi-cover-big">01</span></div><span className="mpi-cover-footer">SAHIB B. <span>ILLINOIS · 2027</span></span></div>
              <div className="mpi-artifact-meta"><div className="mpi-artifact-copy"><span className="mpi-artifact-label">PROJECT SPOTLIGHT</span><strong>{activeTab === "portfolio" ? "Market entry analysis" : "Applied strategy project"}</strong><span>Gies Disruption Lab <i>·</i> Fall 2026</span></div><button className="mpi-open-artifact" aria-label="Open portfolio project" onClick={() => setModal({ date: "PROJECT", month: "PORTFOLIO ARTIFACT PREVIEW", title: "Market entry analysis", subtitle: "A client-ready recommendation grounded in market sizing, competitor research, and financial scenarios. This is a rendered demo artifact—not a verified student record.", type: "LOCAL PREVIEW", icon: "briefcase" })}><ArrowUpRight size={14} /></button></div>
              <div className="mpi-competency-label">VERIFIED COMPETENCIES <span>DEMO RECORD</span></div><div className="mpi-competencies"><span><BadgeCheck size={11} /> Financial Modeling</span><span><BadgeCheck size={11} /> Market Due Diligence</span></div>
              <div className="mpi-artifact-mini"><div className="mpi-mini-chart"><i /><i /><i /><i /><i /><i /></div><div><span>PROJECT SNAPSHOT</span><strong>Scenario analysis</strong><small>Financial assumptions &amp; sensitivities</small></div><ArrowRight size={13} /></div>
              {!publicView && <div className="mpi-private-note"><LockKeyhole size={12} /> Only visible in your private draft</div>}
            </div> : <div className="mpi-private-preview">
              <div className="mpi-private-header"><span><LockKeyhole size={13} /> PRIVATE DRAFT · LOCAL ONLY</span><small>Edits stay in this preview</small></div>
              <label htmlFor="mpi-portfolio-title">Artifact title</label><input id="mpi-portfolio-title" value={portfolioTitle} onChange={(event) => setPortfolioTitle(event.target.value)} />
              <label htmlFor="mpi-portfolio-summary">Recruiter-facing summary</label><textarea id="mpi-portfolio-summary" value={portfolioSummary} onChange={(event) => setPortfolioSummary(event.target.value)} rows={3} />
              <div className="mpi-private-artifact"><div className="mpi-mini-chart"><i /><i /><i /><i /><i /><i /></div><span><strong>{portfolioTitle || "Untitled artifact"}</strong><small>Preview of project card</small></span></div>
              <div className="mpi-private-foot"><span><LockKeyhole size={11} /> No publishing or sharing</span><button onClick={() => setPublicView(true)}>Return to public preview <Eye size={11} /></button></div>
            </div>}
            <div className="mpi-portfolio-foot"><span><ShieldCheck size={12} /> Public view is a preview; nothing is published.</span><button onClick={() => setPublicView(false)}><FileText size={11} /> Edit draft <ArrowRight size={11} /></button></div>
          </section>
          <section className="mpi-card mpi-timeline">
            <div className="mpi-timeline-heading"><div className="mpi-timeline-title"><span className="mpi-heading-icon timeline-icon"><CalendarDays size={15} /></span><span><span className="mpi-section-kicker">LOOKING AHEAD</span><h2>Comprehensive Academic &amp; Career Dashboard</h2></span></div><button className="mpi-timeline-more" onClick={() => setModal({ date: "TIMELINE", month: "YOUR PATH · PREVIEW", title: "Academic & career timeline", subtitle: "Three illustrative checkpoints connect project work, recruiting, and experiential learning documentation across Fall 2026 and Spring 2027.", type: "INTEGRATED TIMELINE", icon: "calendar" })}>View timeline <ArrowRight size={12} /></button></div>
            <div className="mpi-timeline-items">{timeline.map((item) => <article className="mpi-event" key={item.title}>
              <div className={`mpi-event-date ${item.month === "SPRING 2027" ? "spring" : ""}`}><span>{item.month}</span><b>{item.date}</b></div>
              <span className={`mpi-event-icon ${item.icon}`}>{item.icon === "calendar" ? <CalendarDays size={13} /> : item.icon === "briefcase" ? <BriefcaseBusiness size={13} /> : <BadgeCheck size={13} />}</span>
              <div className="mpi-event-copy"><span className="mpi-event-type">{item.type}</span><strong>{item.title}</strong><small>{item.subtitle}</small></div>
              <button className="mpi-event-open" onClick={() => setModal(item)} aria-label={`View ${item.title}`}><ChevronRight size={14} /></button>
            </article>)}</div>
          </section>
          </aside>
        </div>

        <footer className="mpi-sync-footer"><div className="mpi-sync-left"><span className="mpi-sync-icon"><ShieldCheck size={12} /></span><strong>Synced with UIUC Enterprise Systems (Degree Audit, Handshake, Illinois App)</strong><span className="mpi-demo-label"><span /> Demo sync status</span></div><span className="mpi-data-note">Preview data · no live integrations</span></footer>
      </main>

      {modal && <div className="mpi-modal-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeModal(); }}>
        <section className="mpi-modal" role="dialog" aria-modal="true" aria-labelledby="mpi-modal-title">
          <div className="mpi-modal-top"><span className="mpi-modal-icon">{modal.icon === "calendar" ? <CalendarDays size={17} /> : modal.icon === "briefcase" ? <BriefcaseBusiness size={17} /> : <ShieldCheck size={17} />}</span><button className="mpi-close" aria-label="Close dialog" onClick={closeModal}><X size={15} /></button></div>
          <span className="mpi-modal-overline">{modal.month} · {modal.type}</span><h2 id="mpi-modal-title">{modal.title}</h2><p>{modal.subtitle}</p>
          <div className="mpi-modal-preview-note"><ShieldCheck size={13} /> Local preview only. No academic record, calendar, or external system is changed.</div>
          <button className="mpi-modal-done" onClick={closeModal}>Back to My Path <ArrowRight size={13} /></button>
        </section>
      </div>}
    </div>
  );
}

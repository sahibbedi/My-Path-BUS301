import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import {
  ArrowDownToLine, ArrowRight, BadgeCheck, BookOpen, BriefcaseBusiness, CalendarDays,
  Check, ChevronRight, Clock3, Compass, GraduationCap, MapPin, MessageCircle,
  Search, Send, ShieldCheck, Sparkles, Users, X,
} from "lucide-react";
import "./_group.css";

type ModalState =
  | { kind: "booking" }
  | { kind: "message" }
  | { kind: "coffee"; person: string }
  | { kind: "guide"; title: string }
  | null;

const studentGroups = [
  { name: "Women in Finance", detail: "Professional network · Gies" },
  { name: "Illinois Consulting Group", detail: "Student-led consulting" },
  { name: "Accountancy Club", detail: "Career & community" },
  { name: "Illini Union Board", detail: "Campus life & events" },
];

function SectionHeading({ eyebrow, title, icon }: { eyebrow?: string; title: string; icon: ReactNode }) {
  return <div className="mp-section-heading"><span className="mp-section-icon">{icon}</span><div>{eyebrow && <div className="mp-eyebrow">{eyebrow}</div>}<h2 className="mp-heading">{title}</h2></div></div>;
}

export function Dashboard() {
  const [modal, setModal] = useState<ModalState>(null);
  const [query, setQuery] = useState("");
  const [guideViewed, setGuideViewed] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [shadowExpanded, setShadowExpanded] = useState(false);
  const visibleGroups = useMemo(() => studentGroups.filter((group) => `${group.name} ${group.detail}`.toLowerCase().includes(query.toLowerCase())), [query]);

  const openModal = (next: ModalState) => { setSubmitted(false); setModal(next); };
  const closeModal = () => { setModal(null); setSubmitted(false); };
  const submitLocally = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); setSubmitted(true); };

  return (
    <div className="mypath-root">
      <header className="mp-topbar">
        <div className="mp-brand">
          <div className="mp-block-i" aria-label="University of Illinois mark"><span>I</span></div>
          <div className="mp-brand-copy"><div className="mp-product">My Path <span>|</span> Mentorship &amp; Experiential Hub</div><div className="mp-campus">UNIVERSITY OF ILLINOIS URBANA-CHAMPAIGN</div></div>
        </div>
        <div className="mp-top-actions"><button className="mp-help" onClick={() => openModal({ kind: "guide", title: "My Path help & support" })}>How My Path works <ChevronRight size={14} /></button><div className="mp-profile"><div className="mp-avatar">SB</div><div><strong>Sahib B.</strong><span>Finance &amp; Accountancy</span></div><ChevronRight size={15} className="mp-profile-chevron" /></div></div>
      </header>

      <main className="mp-page">
        <div className="mp-welcome">
          <div><div className="mp-kicker"><span className="mp-kicker-line" /> YOUR ILLINI NETWORK, IN ONE PLACE</div><h1>Good morning, Sahib<span>.</span></h1><p>Find the people, experiences, and guidance that move your path forward.</p></div>
           <div className="mp-term"><span className="mp-term-dot" /> FALL 2026 <span className="mp-term-divider" /> Your next chapter starts here</div>
        </div>

        <div className="mp-layout">
          <div className="mp-main-column">
            <section className="mp-card mp-mentorship">
              <div className="mp-card-head"><SectionHeading eyebrow="YOUR PEOPLE" title="Assigned Mentorship & Guidance" icon={<Users size={17} />} /><button className="mp-text-link" onClick={() => openModal({ kind: "message" })}>View all connections <ArrowRight size={14} /></button></div>
              <div className="mp-mentors">
                <article className="mp-mentor">
                  <div className="mp-person-top"><div className="mp-person-avatar advisor">SJ</div><div className="mp-person-info"><h3>Sarah Jenkins</h3><p>Academic Advisor <span className="mp-dotsep">·</span> Gies College of Business</p></div><span className="mp-pill green"><span className="mp-online" /> Your advisor</span></div>
                  <div className="mp-mentor-note">“Let’s make sure your courses are opening the right doors.”</div>
                  <button className="mp-button" onClick={() => openModal({ kind: "booking" })}><CalendarDays size={13} /> Book 1-on-1 Check-in</button>
                </article>
                <div className="mp-mentor-divider" />
                <article className="mp-mentor">
                  <div className="mp-person-top"><div className="mp-person-avatar peer">AM</div><div className="mp-person-info"><h3>Alex M.</h3><p>Peer Mentor / Advisor TA</p></div><span className="mp-pill">Peer mentor</span></div>
                  <div className="mp-discussion"><span className="mp-discussion-label">RECENT DISCUSSION</span><span className="mp-discussion-topic">Internship recruiting timeline</span></div>
                  <button className="mp-button secondary" onClick={() => openModal({ kind: "message" })}><MessageCircle size={13} /> Message Alex</button>
                </article>
              </div>
              <div className="mp-response-note"><ShieldCheck size={13} /> Your advising conversations are private to your support team.</div>
            </section>

            <div className="mp-mid-grid">
              <section className="mp-card mp-shadow-card">
                 <div className="mp-card-head"><SectionHeading eyebrow="STEP OUTSIDE YOUR MAJOR" title="Major Shadowing Program" icon={<Compass size={17} />} /><button className="mp-icon-button" aria-label="Explore shadowing details" onClick={() => setShadowExpanded(!shadowExpanded)}><ArrowRight size={15} /></button></div>
                <button className="mp-shadow-preview" onClick={() => setShadowExpanded(!shadowExpanded)}>
                  <div className="mp-shadow-art"><span className="mp-art-ring ring-one" /><span className="mp-art-ring ring-two" /><span className="mp-art-cross">+</span><span className="mp-art-label">CROSS-COLLEGE<br />PERSPECTIVE</span><span className="mp-art-stamp">UIUC</span></div>
                  <span className="mp-shadow-text"><span className="mp-pill orange"><CalendarDays size={10} /> Upcoming Session: Oct 28</span><strong>Major Shadow: Computer Science + Crop Sciences</strong><span>See how data and agriculture meet on campus.</span></span>
                </button>
                {shadowExpanded && <div className="mp-shadow-detail"><MapPin size={13} /> Research Park · 45 min · Hosted by two Illini faculty</div>}
                <div className="mp-shadow-footer"><span><Clock3 size={12} /> 3 openings this month</span><button className="mp-text-link" onClick={() => setShadowExpanded(!shadowExpanded)}>Explore Shadowing Openings <ArrowRight size={13} /></button></div>
              </section>

              <section className="mp-card mp-opportunity-card">
                <div className="mp-card-head"><SectionHeading eyebrow="LEARN BY DOING" title="Project & Opportunity Board" icon={<BriefcaseBusiness size={17} />} /><button className="mp-icon-button" aria-label="View all opportunities" onClick={() => openModal({ kind: "guide", title: "Opportunity board" })}><ArrowRight size={15} /></button></div>
                <div className="mp-opportunity">
                  <div className="mp-op-icon client"><BriefcaseBusiness size={15} /></div><div className="mp-op-copy"><div className="mp-op-title">Gies Disruption Lab Client Project</div><div className="mp-op-org">Gies College of Business <span>·</span> 4–6 hrs / wk</div><div className="mp-tags"><span className="mp-tag">Client strategy</span><span className="mp-tag">Team project</span></div></div><button className="mp-small-arrow" aria-label="View Gies Disruption Lab project" onClick={() => openModal({ kind: "guide", title: "Gies Disruption Lab Client Project" })}><ChevronRight size={15} /></button>
                </div>
                <div className="mp-op-sep" />
                <div className="mp-opportunity">
                  <div className="mp-op-icon research"><GraduationCap size={16} /></div><div className="mp-op-copy"><div className="mp-op-title">Student Consulting Clinic</div><div className="mp-op-org">Community partner engagement <span>·</span> Spring</div><div className="mp-tags"><span className="mp-tag">Pro bono consulting</span><span className="mp-tag">Open to all majors</span></div></div><button className="mp-small-arrow" aria-label="View Student Consulting Clinic" onClick={() => openModal({ kind: "guide", title: "Student Consulting Clinic" })}><ChevronRight size={15} /></button>
                </div>
                <div className="mp-board-footer"><Sparkles size={13} /> Opportunities matched to your interests <button onClick={() => openModal({ kind: "guide", title: "Opportunity preferences" })}>Edit</button></div>
              </section>
            </div>

            <div className="mp-bottom-strip"><span className="mp-strip-mark">I</span><div><strong>Your path is more than a plan.</strong><span>Small conversations can lead to big directions.</span></div><button className="mp-strip-link" onClick={() => openModal({ kind: "booking" })}>Make your next connection <ArrowRight size={14} /></button><div className="mp-strip-pattern" /></div>
          </div>

          <aside className="mp-sidebar">
            <section className="mp-card mp-alumni">
              <div className="mp-card-head"><SectionHeading eyebrow="PEOPLE WHO'VE BEEN THERE" title="Verified Alumni Network" icon={<BadgeCheck size={17} />} /><span className="mp-count">02</span></div>
              <article className="mp-alum">
                <div className="mp-alum-head"><div className="mp-person-avatar alum-one">JT</div><div className="mp-alum-info"><strong>Jordan T.</strong><span>Consultant <b>·</b> Chicago, IL</span></div><span className="mp-alum-mark">I</span></div>
                <div className="mp-alum-meta"><span className="mp-pill verified"><BadgeCheck size={10} /> Verified Illini Alum</span><span className="mp-alum-sector">CONSULTING</span></div>
                <button className="mp-button secondary coffee-button" onClick={() => openModal({ kind: "coffee", person: "Jordan T." })}>Request 15-min Coffee Chat <ArrowRight size={13} /></button>
              </article>
              <article className="mp-alum">
                <div className="mp-alum-head"><div className="mp-person-avatar alum-two">RP</div><div className="mp-alum-info"><strong>Riley P.</strong><span>Portfolio Analyst <b>·</b> New York, NY</span></div><span className="mp-alum-mark">I</span></div>
                <div className="mp-alum-meta"><span className="mp-pill verified"><BadgeCheck size={10} /> Verified Illini Alum</span><span className="mp-alum-sector">ASSET MANAGEMENT</span></div>
                <button className="mp-button secondary coffee-button" onClick={() => openModal({ kind: "coffee", person: "Riley P." })}>Request 15-min Coffee Chat <ArrowRight size={13} /></button>
              </article>
            </section>

            <section className="mp-card mp-community">
               <div className="mp-card-head"><SectionHeading eyebrow="FIND YOUR PEOPLE" title="Campus Involvement & Student/RSO Bios" icon={<Users size={17} />} /><button className="mp-icon-button small" aria-label="Open RSO directory" onClick={() => document.getElementById("rso-search")?.focus()}><Search size={14} /></button></div>
              <div className="mp-search"><Search size={14} /><input id="rso-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search the RSO Directory" aria-label="Search the RSO Directory" /><span className="mp-search-key">⌘ K</span></div>
              <div className="mp-affiliated-label">AFFILIATED WITH YOUR INTERESTS</div>
              <div className="mp-groups">{visibleGroups.length ? visibleGroups.slice(0, 3).map((group) => <button key={group.name} className="mp-group-pill" title={group.detail} onClick={() => openModal({ kind: "guide", title: group.name })}>{group.name}<ArrowRight size={11} /></button>) : <div className="mp-no-results">No groups match “{query}”. Try another search.</div>}</div>
              <div className="mp-leadership">
                <div className="mp-leadership-title">STUDENT LEADERS NEAR YOU <button onClick={() => openModal({ kind: "guide", title: "Student leadership directory" })}>See all</button></div>
                <div className="mp-leader"><span className="mp-leader-avatar leader-a">MC</span><span><strong>Maya C.</strong><small>President, Women in Finance</small></span><span className="mp-leader-year">’26</span></div>
                <div className="mp-leader"><span className="mp-leader-avatar leader-b">DK</span><span><strong>Dev K.</strong><small>Project Lead, ICG</small></span><span className="mp-leader-year">’27</span></div>
              </div>
            </section>

            <section className="mp-card mp-guides">
              <div className="mp-card-head"><SectionHeading eyebrow="KEEP MOVING FORWARD" title="Resource Guides" icon={<BookOpen size={17} />} /><span className="mp-guides-label">QUICK LINKS</span></div>
              <button className="mp-guide-row" onClick={() => { setGuideViewed("4-Year Degree Roadmap Guide"); openModal({ kind: "guide", title: "4-Year Degree Roadmap Guide" }); }}><span className="mp-guide-icon"><BookOpen size={14} /></span><span className="mp-guide-copy"><strong>4-Year Degree Roadmap Guide</strong><small>Plan courses around your goals</small></span><span className="mp-guide-action">{guideViewed === "4-Year Degree Roadmap Guide" ? <Check size={14} /> : <ArrowDownToLine size={14} />}</span></button>
              <button className="mp-guide-row" onClick={() => { setGuideViewed("Experiential Learning Credit Checklist"); openModal({ kind: "guide", title: "Experiential Learning Credit Checklist" }); }}><span className="mp-guide-icon checklist"><Check size={14} /></span><span className="mp-guide-copy"><strong>Experiential Learning Credit Checklist</strong><small>Know what qualifies for credit</small></span><span className="mp-guide-action">{guideViewed === "Experiential Learning Credit Checklist" ? <Check size={14} /> : <ArrowDownToLine size={14} />}</span></button>
            </section>
            <div className="mp-sidebar-foot"><span><ShieldCheck size={12} /> Built for Illini, with Illini</span><span>MY PATH <b>·</b> UIUC</span></div>
          </aside>
        </div>
      </main>

      {modal && <div className="mp-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeModal(); }}>
        <div className="mp-modal" role="dialog" aria-modal="true" aria-labelledby="mp-modal-title">
          <div className="mp-modal-top"><div><span className="mp-modal-eyebrow">MY PATH · UIUC</span><h2 id="mp-modal-title" className="mp-heading">{submitted ? "A note for your next step" : modal.kind === "booking" ? "Book a check-in" : modal.kind === "message" ? "Start a conversation" : modal.kind === "coffee" ? `Coffee with ${modal.person}` : modal.title}</h2></div><button className="mp-icon-button" onClick={closeModal} aria-label="Close"><X size={16} /></button></div>
          {submitted ? <div className="mp-success"><span><Check size={18} /></span><strong>Your draft is ready.</strong><p>This is a local preview only. Nothing has been sent or booked.</p><button className="mp-button navy" onClick={closeModal}>Done</button></div> : modal.kind === "booking" ? <form onSubmit={submitLocally}><p className="mp-modal-intro">Choose a time that works for you. Your selection stays in this prototype.</p><div className="mp-booking-advisor"><span className="mp-person-avatar advisor">SJ</span><span><strong>Sarah Jenkins</strong><small>Academic Advisor · Gies</small></span><span className="mp-pill green">20 min</span></div><label>Meeting format</label><div className="mp-choice-row"><label className="mp-choice"><input type="radio" name="format" defaultChecked /> In person</label><label className="mp-choice"><input type="radio" name="format" /> Video call</label></div><label htmlFor="mp-date">Preferred date</label><input id="mp-date" type="date" defaultValue="2025-10-23" required /><label htmlFor="mp-slot">Available time</label><select id="mp-slot" className="mp-modal-select" defaultValue="10:30 AM"><option>10:30 AM</option><option>1:00 PM</option><option>2:30 PM</option></select><div className="mp-modal-disclaimer"><ShieldCheck size={13} /> Preview only — no booking will be made.</div><button className="mp-button mp-modal-submit" type="submit">Review check-in request <ArrowRight size={14} /></button></form> : modal.kind === "message" ? <form onSubmit={submitLocally}><p className="mp-modal-intro">Send Alex a thoughtful opening note about what you’d like to discuss.</p><label htmlFor="mp-message-topic">Topic</label><input id="mp-message-topic" placeholder="e.g. Internship recruiting timeline" required /><label htmlFor="mp-message-body">Your message</label><textarea id="mp-message-body" rows={4} placeholder="Hi Alex, I’d love to hear how you approached…" required /><div className="mp-modal-disclaimer"><ShieldCheck size={13} /> Draft stays in this local preview; it is not sent.</div><button className="mp-button mp-modal-submit" type="submit">Save message draft <Send size={13} /></button></form> : modal.kind === "coffee" ? <form onSubmit={submitLocally}><p className="mp-modal-intro">Introduce yourself and share what you hope to learn from a brief conversation.</p><label htmlFor="mp-coffee-note">A short introduction</label><textarea id="mp-coffee-note" rows={4} defaultValue="Hi, I’m Sahib, a Finance & Accountancy student at UIUC. I’d love to hear about your path into the industry." required /><div className="mp-modal-disclaimer"><ShieldCheck size={13} /> This is a preview. Your request will not be sent to {modal.person}.</div><button className="mp-button mp-modal-submit" type="submit">Preview coffee request <ArrowRight size={14} /></button></form> : <div className="mp-guide-modal"><div className="mp-guide-modal-icon"><BookOpen size={20} /></div><p className="mp-modal-intro">A practical resource from the Illini community, designed to help you take your next step with confidence.</p><div className="mp-guide-preview-lines"><span /><span /><span /><span /></div><div className="mp-modal-disclaimer"><ShieldCheck size={13} /> Resource preview · no external file or request is generated.</div><button className="mp-button mp-modal-submit" onClick={() => { setGuideViewed(modal.title); closeModal(); }}>Got it <Check size={14} /></button></div>}
        </div>
      </div>}
    </div>
  );
}

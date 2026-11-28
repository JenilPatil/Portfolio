import React from 'react';
import {
  PORTFOLIO_PLATES,
  WORK_HISTORY,
  EDUCATION,
  TOOLBELT,
  INTERNSHIPS,
  PROJECTS,
  CERTIFICATES
} from '../../data/portfolioData';
import { X, ExternalLink, Mail, Phone } from 'lucide-react';

interface MinecraftModalProps {
  stationId: string | null;
  onClose: () => void;
}

export const MinecraftModal: React.FC<MinecraftModalProps> = ({ stationId, onClose }) => {
  if (!stationId) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.72)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}
      onClick={onClose}
    >
      <div
        className="mc-panel"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '800px',
          maxHeight: '85vh',
          overflowY: 'auto',
          padding: '36px 32px',
          color: '#ffffff',
          position: 'relative'
        }}
      >
        {/* Close Button */}
        <button
          className="mc-button"
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            padding: '6px 12px',
            fontSize: '13px'
          }}
        >
          <X size={16} /> ESC
        </button>

        {/* 1. INTRO & PARK PLAZA */}
        {stationId === 'intro' && (() => {
          const coverPlate = PORTFOLIO_PLATES[0];
          return (
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--mc-emerald)', textTransform: 'uppercase', marginBottom: '8px' }}>
                📍 District: Park Plaza · Central Entrance
              </div>
              <h2 style={{ fontSize: '32px', fontWeight: 800, color: '#ffffff', marginBottom: '4px' }}>
                {coverPlate.content.heading}
              </h2>
              {coverPlate.content.subheading && (
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--mc-gold)', marginBottom: '14px' }}>
                  {coverPlate.content.subheading}
                </p>
              )}
              {coverPlate.content.description.map((desc, idx) => (
                <p key={idx} style={{ fontSize: '16px', color: '#cbd5e1', lineHeight: 1.65, marginBottom: '20px' }}>
                  {desc}
                </p>
              ))}
              {coverPlate.content.metrics && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', background: 'rgba(0,0,0,0.4)', padding: '16px', border: '2px solid #4a4a4a', marginBottom: '20px' }}>
                  {coverPlate.content.metrics.map((m, idx) => (
                    <div key={idx}>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#9ca3af', textTransform: 'uppercase' }}>{m.label}</div>
                      <div style={{ fontWeight: 700, fontSize: '15px', color: '#ffffff', marginTop: '2px' }}>{m.value}</div>
                    </div>
                  ))}
                </div>
              )}
              {coverPlate.content.tags && (
                <div style={{ marginBottom: '22px' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#9ca3af', textTransform: 'uppercase', marginBottom: '8px' }}>
                    Core Stack
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {coverPlate.content.tags.map((tag, idx) => (
                      <span key={idx} style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', background: 'rgba(23, 221, 98, 0.15)', color: 'var(--mc-emerald)', padding: '4px 10px', border: '1px solid var(--mc-emerald)' }}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', borderTop: '2px solid #4a4a4a', paddingTop: '16px' }}>
                <a
                  href="mailto:jenil.patil23@gmail.com"
                  className="mc-button mc-button-primary"
                >
                  <Mail size={15} /> Email Me
                </a>
                <a
                  href="https://github.com/JenilPatil"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mc-button"
                >
                  GitHub <ExternalLink size={13} />
                </a>
                <a
                  href="https://www.linkedin.com/in/jenil-patil-648734271/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mc-button"
                >
                  LinkedIn <ExternalLink size={13} />
                </a>
              </div>
            </div>
          );
        })()}

        {/* 2. EDUCATION & ACADEMY WOODS */}
        {stationId === 'education' && (
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--mc-gold)', textTransform: 'uppercase', marginBottom: '8px' }}>
              🎓 District: Academy Woods Campus
            </div>
            <h2 style={{ fontSize: '30px', fontWeight: 800, color: '#ffffff', marginBottom: '20px' }}>
              Academic Background & Degrees
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {EDUCATION.map((edu, idx) => (
                <div key={idx} style={{ background: 'rgba(0,0,0,0.4)', padding: '16px 20px', border: '2px solid #4a4a4a', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h4 style={{ fontSize: '16px', fontWeight: 700, color: '#ffffff' }}>{edu.institution}</h4>
                    <p style={{ fontSize: '14px', color: '#9ca3af' }}>{edu.degree}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 700, color: 'var(--mc-emerald)', background: 'rgba(23, 221, 98, 0.15)', padding: '4px 10px', border: '1px solid var(--mc-emerald)' }}>
                      {edu.score}
                    </span>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#9ca3af', marginTop: '6px' }}>
                      {edu.period}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. SKILLS & REDSTONE LAB */}
        {stationId === 'skills' && (
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--mc-diamond)', textTransform: 'uppercase', marginBottom: '8px' }}>
              💻 District: Redstone Tech Lab
            </div>
            <h2 style={{ fontSize: '30px', fontWeight: 800, color: '#ffffff', marginBottom: '20px' }}>
              Technical Repertoire & Frameworks
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
              {TOOLBELT.map((cat, idx) => (
                <div key={idx} style={{ background: 'rgba(0,0,0,0.4)', padding: '16px', border: '2px solid #4a4a4a' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 700, color: 'var(--mc-diamond)', textTransform: 'uppercase', marginBottom: '10px' }}>
                    {cat.category}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {cat.skills.map((s, sIdx) => (
                      <span key={sIdx} style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', background: '#333333', color: '#ffffff', padding: '4px 10px', border: '1px solid #555555' }}>
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. WORK EXPERIENCE & CORPORATE CITY */}
        {stationId === 'experience' && (
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--mc-diamond)', textTransform: 'uppercase', marginBottom: '8px' }}>
              🏢 District: Edso Services Corporate Tower
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '6px' }}>
              <h2 style={{ fontSize: '30px', fontWeight: 800, color: '#ffffff' }}>
                {WORK_HISTORY[0].company}
              </h2>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--mc-gold)' }}>
                {WORK_HISTORY[0].period}
              </span>
            </div>
            <p style={{ fontSize: '15px', color: 'var(--mc-emerald)', fontWeight: 600, marginBottom: '14px' }}>
              {WORK_HISTORY[0].role} · {WORK_HISTORY[0].location}
            </p>
            <p style={{ fontSize: '15px', color: '#cbd5e1', lineHeight: 1.65, marginBottom: '18px' }}>
              {WORK_HISTORY[0].summary}
            </p>
            <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#ffffff', marginBottom: '10px' }}>
              Key Contributions & ERP Deliverables:
            </h4>
            <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px', color: '#cbd5e1', marginBottom: '22px' }}>
              {WORK_HISTORY[0].responsibilities.map((resp, i) => (
                <li key={i}>{resp}</li>
              ))}
            </ul>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
              {WORK_HISTORY[0].stack.map((t, i) => (
                <span key={i} style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', background: '#2563eb', color: '#ffffff', padding: '4px 10px', border: '1px solid #60a5fa' }}>
                  {t}
                </span>
              ))}
            </div>
            <div style={{ borderTop: '2px solid #4a4a4a', paddingTop: '16px' }}>
              <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--mc-gold)', marginBottom: '8px' }}>
                Internship Milestones:
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {INTERNSHIPS.map((intern, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px', color: '#cbd5e1' }}>
                    <span><strong>{intern.title}</strong> — {intern.company}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--mc-gold)' }}>{intern.date}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 5. PROJECTS & INNOVATION PLAZA (SERVICE HUB & VOYAGEVILLA) */}
        {stationId === 'projects' && (
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--mc-emerald)', textTransform: 'uppercase', marginBottom: '8px' }}>
              🏙️ District: Project Innovation City
            </div>
            <h2 style={{ fontSize: '30px', fontWeight: 800, color: '#ffffff', marginBottom: '20px' }}>
              Shipped Systems & Landmarks
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '18px' }}>
              {PROJECTS.map((proj) => (
                <div key={proj.id} style={{ background: 'rgba(0,0,0,0.4)', padding: '20px', border: '2px solid #4a4a4a', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--mc-gold)', marginBottom: '8px' }}>{proj.title}</h3>
                    <p style={{ fontSize: '14px', color: '#cbd5e1', lineHeight: 1.6, marginBottom: '14px' }}>{proj.description}</p>
                  </div>
                  <div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '16px' }}>
                      {proj.stack.map((stk, sIdx) => (
                        <span key={sIdx} style={{ fontFamily: 'var(--font-mono)', fontSize: '11.5px', background: 'rgba(23, 221, 98, 0.2)', color: 'var(--mc-emerald)', padding: '3px 8px', border: '1px solid var(--mc-emerald)' }}>
                          {stk}
                        </span>
                      ))}
                    </div>
                    <a
                      href={proj.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mc-button"
                      style={{ width: '100%', justifyContent: 'center' }}
                    >
                      GitHub Profile <ExternalLink size={13} />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. SKY ISLAND & CERTIFICATIONS */}
        {stationId === 'sky-island' && (
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--mc-gold)', textTransform: 'uppercase', marginBottom: '8px' }}>
              ☁️ District: Aether Peaks Sky Island
            </div>
            <h2 style={{ fontSize: '30px', fontWeight: 800, color: '#ffffff', marginBottom: '16px' }}>
              Verified Coursera Certifications
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
              {CERTIFICATES.map((cert) => (
                <a
                  key={cert.id}
                  href={cert.verifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    background: 'rgba(0,0,0,0.4)',
                    padding: '12px 16px',
                    border: cert.isSpecialization ? '2px solid var(--mc-gold)' : '2px solid #4a4a4a',
                    textDecoration: 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px'
                  }}
                >
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#ffffff' }}>{cert.title}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#9ca3af' }}>{cert.issuer} ({cert.date})</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--mc-gold)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                      Verify <ExternalLink size={10} />
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* 7. DESTINATION BEACON & CONTACT */}
        {stationId === 'contact' && (
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--mc-emerald)', textTransform: 'uppercase', marginBottom: '8px' }}>
              🏆 District: Summit Destination Beacon
            </div>
            <h2 style={{ fontSize: '32px', fontWeight: 800, color: '#ffffff', marginBottom: '14px' }}>
              Let's Connect & Build.
            </h2>
            <p style={{ fontSize: '15.5px', color: '#cbd5e1', lineHeight: 1.65, marginBottom: '24px' }}>
              Based in Pune, India. Open to conversations about software engineering, React.js, Django, and full-stack development.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <a
                href="mailto:jenil.patil23@gmail.com"
                className="mc-button mc-button-primary"
                style={{ justifyContent: 'center', fontSize: '16px', padding: '12px' }}
              >
                <Mail size={18} /> Email: jenil.patil23@gmail.com
              </a>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                <a
                  href="tel:8141030494"
                  className="mc-button"
                  style={{ justifyContent: 'center' }}
                >
                  <Phone size={15} /> 8141030494
                </a>
                <a
                  href="https://www.linkedin.com/in/jenil-patil-648734271/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mc-button"
                  style={{ justifyContent: 'center' }}
                >
                  LinkedIn ↗
                </a>
                <a
                  href="https://github.com/JenilPatil"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mc-button"
                  style={{ justifyContent: 'center' }}
                >
                  GitHub ↗
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

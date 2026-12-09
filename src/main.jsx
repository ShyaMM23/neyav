import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Instagram, Menu, X, Heart, Sparkles, Play, ChevronLeft, ChevronRight, Volume2 } from 'lucide-react';
import './styles.css';
import { photos, reels } from './media.js';

const instagram = 'https://www.instagram.com/neya_jpeg/';
const contactEmail = 'neyashree432@gmail.com';
const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(contactEmail)}`;
const work = [
  { title: 'A little beauty ritual', category: 'BEAUTY & SKINCARE', image: photos.beauty, note: 'Beauty favourites, everyday moments' },
  { title: 'Getting dressed, slowly', category: 'FASHION', image: photos.fashion, note: 'Personal style & outfit inspiration' },
  { title: 'The softer side of life', category: 'LIFESTYLE', image: photos.lifestyle, note: 'Little moments worth remembering' },
];

const GLYPHS = ['✦', '♡', '✿', '✧', '❀'];

/* A little burst of sparkles / hearts. Re-mounts (and replays) whenever `k` changes. */
function Burst({ k, count = 14, spread = 90 }) {
  if (!k) return null;
  return <span className="burst" key={k} aria-hidden="true">
    {Array.from({ length: count }).map((_, i) => {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.5;
      const d = spread * (0.55 + Math.random() * 0.6);
      return <i key={i} style={{ '--dx': `${Math.cos(a) * d}px`, '--dy': `${Math.sin(a) * d - 20}px`, '--s': (0.7 + Math.random() * 0.9).toFixed(2), '--t': `${(Math.random() * 120 - 60) | 0}deg`, '--dl': `${(Math.random() * 120) | 0}ms` }}>{GLYPHS[i % GLYPHS.length]}</i>;
    })}
  </span>;
}

function Shades({ shades }) {
  return <span className="shades" aria-hidden="true">{shades.map((c) => <i key={c} style={{ background: c }} />)}</span>;
}

function ReelCard({ reel, index, onOpen, paused }) {
  const ref = useRef(null);
  const vid = useRef(null);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [burst, setBurst] = useState(0);

  // Only attach the video source once the card is close to the viewport.
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (!('IntersectionObserver' in window)) { setNear(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: '300px' });
    io.observe(el); return () => io.disconnect();
  }, []);

  useEffect(() => { if (paused && vid.current) vid.current.pause(); }, [paused]);

  const canHover = () => window.matchMedia && window.matchMedia('(hover:hover)').matches;
  const enter = () => {
    if (!canHover() || paused) return;
    setBurst((b) => b + 1);
    const v = vid.current; if (v && ready) { v.muted = true; v.play().catch(() => {}); }
  };
  const leave = () => { const v = vid.current; if (v) { v.pause(); v.currentTime = 0.1; } };
  const key = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(index); } };

  return <div ref={ref} className={`reel-slot reel-slot-${index + 1}`} style={{ '--i': index }}
    onMouseEnter={enter} onMouseLeave={leave} onFocus={enter} onBlur={leave}>
    <div className="reel-card" role="button" tabIndex={0} aria-label={`Play ${reel.title} — ${reel.tag.toLowerCase()}`} onClick={() => onOpen(index)} onKeyDown={key}>
      {!ready && !failed && <div className="reel-loading" role="status"><span className="reel-spinner" /><span>LOADING REEL</span></div>}
      {failed && <div className="reel-loading reel-failed"><span className="reel-flower">✿</span><span>REEL COMING SOON</span></div>}
      {near && !failed && <video ref={vid} className="reel-video" src={reel.src} muted loop playsInline preload="metadata"
        disablePictureInPicture disableRemotePlayback controlsList="nodownload noremoteplayback"
        onContextMenu={(e) => e.preventDefault()} draggable={false}
        onLoadedMetadata={(e) => { try { e.currentTarget.currentTime = 0.1; } catch {} }}
        onLoadedData={() => setReady(true)} onError={() => setFailed(true)} />}
      <span className="reel-shine" aria-hidden="true" />
      <span className="reel-tag">{reel.tag}</span>
      {ready && <span className="reel-play" aria-hidden="true"><Play size={20} fill="currentColor" /></span>}
    </div>
    <div className="reel-pop" aria-hidden="true">
      <span className="reel-pop-tip">✦ {reel.tip}</span>
      <span className="reel-pop-line">{reel.line}</span>
      <Shades shades={reel.shades} />
    </div>
    <Burst k={burst} />
  </div>;
}

function ReelModal({ index, onClose, onNav }) {
  const reel = reels[index];
  const vid = useRef(null);
  const [burst, setBurst] = useState(0);
  const [toast, setToast] = useState(false);
  const [loading, setLoading] = useState(true);
  const surprised = useRef(new Set());

  useEffect(() => {
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNav(1);
      if (e.key === 'ArrowLeft') onNav(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [onClose, onNav]);

  useEffect(() => { setLoading(true); setToast(false); }, [index]);

  // The surprise: the first time each reel plays, a shower of sparkles + a glow note appears.
  const onPlay = () => {
    if (surprised.current.has(index)) return;
    surprised.current.add(index);
    setBurst((b) => b + 1); setToast(true);
    window.setTimeout(() => setToast(false), 3400);
  };

  return <div className="reel-modal-backdrop" role="dialog" aria-modal="true" aria-label={`${reel.title} player`} onClick={onClose}>
    <div className="reel-modal" onClick={(e) => e.stopPropagation()}>
      <button className="modal-close" onClick={onClose} aria-label="Close"><X size={18} /></button>
      <div className="modal-stage">
        <div className="modal-video-frame">
          {loading && <div className="reel-loading"><span className="reel-spinner" /><span>LOADING REEL</span></div>}
          <video key={reel.src} ref={vid} className="modal-video" src={reel.src} controls autoPlay loop playsInline preload="auto"
            controlsList="nodownload noremoteplayback noplaybackrate" disablePictureInPicture disableRemotePlayback
            onContextMenu={(e) => e.preventDefault()}
            onLoadedData={() => setLoading(false)} onPlay={onPlay} />
          <Burst k={burst} count={26} spread={170} />
          <div className={toast ? 'glow-toast show' : 'glow-toast'} role="status"><Sparkles size={14} /> glow unlocked — you found a little surprise</div>
        </div>
        <button className="modal-nav modal-prev" onClick={() => onNav(-1)} aria-label="Previous reel"><ChevronLeft size={20} /></button>
        <button className="modal-nav modal-next" onClick={() => onNav(1)} aria-label="Next reel"><ChevronRight size={20} /></button>
      </div>
      <div className="modal-copy">
        <span className="modal-tag">{reel.tag}</span>
        <h3>{reel.tip}, <em>{reel.title.toLowerCase()}</em></h3>
        <p>{reel.line}</p>
        <div className="modal-shades"><span>TODAY'S SHADES</span><Shades shades={reel.shades} /></div>
        <p className="modal-hint"><Volume2 size={13} /> Sound is on — use the player controls to mute.</p>
        <a className="button button-dark" href={reel.instagramUrl} target="_blank" rel="noopener noreferrer">Watch on Instagram <ArrowUpRight size={16} /></a>
        <div className="modal-count">{String(index + 1).padStart(2, '0')} / {String(reels.length).padStart(2, '0')}</div>
      </div>
    </div>
  </div>;
}


/* ---------- Instagram insights (Nov 8 – Dec 8, 2026) ---------- */
const insights = {
  period: 'Nov 8 – Dec 8, 2026', handle: '@neya_jpeg', followers: 2516, reels: 35,
  reach: [{ label: 'Reel views', to: 982, suffix: 'K' }, { label: 'Viewers', to: 441, suffix: 'K' }],
  engage: [
    { label: 'Likes', to: 27, suffix: 'K' }, { label: 'Comments', to: 2.3, suffix: 'K', d: 1 }, { label: 'Reposts', to: 778 },
    { label: 'Shares', to: 16, suffix: 'K' }, { label: 'Saves', to: 33, suffix: 'K' },
  ],
  women: 71.6, men: 28.4,
  countries: [['India', 94.0], ['Sri Lanka', 2.4], ['United Arab Emirates', 0.6], ['United Kingdom', 0.5], ['Malaysia', 0.5]],
  cities: [['Chennai', 44.6], ['Madurai', 8.1], ['Virudunagar', 6.6], ['Bengaluru', 5.0], ['Coimbatore', 4.9]],
};

function useInView(threshold = 0.25) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (!('IntersectionObserver' in window)) { setSeen(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold });
    io.observe(el); return () => io.disconnect();
  }, [threshold]);
  return [ref, seen];
}

function CountUp({ to, d = 0, suffix = '', run }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!run) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setV(to); return; }
    let raf, t0; const dur = 1500;
    const tick = (t) => { t0 = t0 ?? t; const p = Math.min((t - t0) / dur, 1); setV(to * (1 - Math.pow(1 - p, 3))); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [run, to]);
  return <>{d ? v.toFixed(d) : Math.round(v).toLocaleString('en-IN')}{suffix}</>;
}

function BarList({ title, rows, run, max }) {
  return <div className="ins-card">
    <h3 className="ins-title">{title}</h3>
    <ul className="bar-list">
      {rows.map(([name, pct], i) => <li key={name}>
        <div className="bar-row"><span>{name}</span><b>{pct.toFixed(1)}%</b></div>
        <div className="bar-track"><i style={{ width: run ? `${Math.max((pct / max) * 100, 1.5)}%` : '0%', transitionDelay: `${i * 90}ms` }} /></div>
      </li>)}
    </ul>
  </div>;
}

function Insights() {
  const [ref, seen] = useInView();
  const C = 2 * Math.PI * 54; // donut circumference
  const women = (insights.women / 100) * C;
  return <section className="insights" id="insights" ref={ref}>
    <div className="section-wrap">
      <div className="section-kicker">02 / BY THE NUMBERS</div>
      <div className="ins-heading">
        <h2>Real people,<br /><em>real love.</em></h2>
        <p>My last 30 days on Instagram — {insights.period}. A little proof that the little things land.</p>
      </div>

      <div className="ins-reach">
        {insights.reach.map((r) => <div className="ins-big" key={r.label}>
          <span className="ins-label">{r.label}</span>
          <strong><CountUp to={r.to} suffix={r.suffix} run={seen} /></strong>
        </div>)}
        <div className="ins-big ins-big-sm"><span className="ins-label">Followers</span><strong><CountUp to={insights.followers} run={seen} /></strong></div>
        <div className="ins-big ins-big-sm"><span className="ins-label">Reels posted</span><strong><CountUp to={insights.reels} run={seen} /></strong></div>
      </div>

      <div className="ins-engage">
        {insights.engage.map((e) => <div key={e.label} className={e.label === 'Saves' ? 'ins-pill hot' : 'ins-pill'}>
          <span className="ins-label">{e.label}</span>
          <strong><CountUp to={e.to} d={e.d || 0} suffix={e.suffix || ''} run={seen} /></strong>
          {e.label === 'Saves' && <em>✦ more than likes</em>}
        </div>)}
      </div>

      <div className="ins-grid">
        <div className="ins-card ins-gender">
          <h3 className="ins-title">Who's watching</h3>
          <div className="donut-wrap">
            <svg viewBox="0 0 140 140" className="donut" role="img" aria-label={`${insights.women}% women, ${insights.men}% men`}>
              <circle cx="70" cy="70" r="54" className="donut-bg" />
              <circle cx="70" cy="70" r="54" className="donut-fill" strokeDasharray={`${seen ? women : 0} ${C}`} transform="rotate(-90 70 70)" />
            </svg>
            <div className="donut-center"><strong><CountUp to={insights.followers} run={seen} /></strong><span>followers</span></div>
          </div>
          <div className="gender-legend">
            <div><b>{insights.women}%</b><span><i className="dot-w" /> Women</span></div>
            <div><b>{insights.men}%</b><span><i className="dot-m" /> Men</span></div>
          </div>
        </div>
        <BarList title="Top countries" rows={insights.countries} run={seen} max={94} />
        <BarList title="Top cities" rows={insights.cities} run={seen} max={44.6} />
      </div>
      <p className="ins-note">Source: Instagram follower &amp; content insights for {insights.handle}, {insights.period} (30 days).</p>
    </div>
  </section>;
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openReel, setOpenReel] = useState(null);
  const closeReel = useCallback(() => setOpenReel(null), []);
  const navReel = useCallback((d) => setOpenReel((i) => (i === null ? i : (i + d + reels.length) % reels.length)), []);
  const [loading, setLoading] = useState(true);
  React.useEffect(() => { const id = window.setTimeout(() => setLoading(false), 1900); return () => window.clearTimeout(id); }, []);
  const nav = [['Reels', '#reels'], ['Insights', '#insights'], ['Work', '#work'], ['About', '#about'], ['Contact', '#contact']];

  const closeMenu = () => setMenuOpen(false);
  return <>
    {loading && <div className="beauty-loader" role="status" aria-label="Loading Neya's world"><div className="loader-sparkle">✦</div><div className="loader-wordmark">neya <em>shree v.</em></div><div className="loader-caption">A LITTLE BEAUTY IS LOADING</div><div className="loader-line"><span/></div></div>}
    <header className="header">
      <a className="brand" href="#top" onClick={closeMenu}><span className="brand-mark">n.</span><span>neya shree v.</span></a>
      <nav className={menuOpen ? 'nav nav-open' : 'nav'}>{nav.map(([label, href]) => <a key={label} href={href} onClick={closeMenu}>{label}</a>)}</nav>
      <a className="nav-cta" href={gmailComposeUrl} target="_blank" rel="noopener noreferrer">Let's connect <ArrowUpRight size={15}/></a>
      <button className="menu-toggle" aria-label="Toggle navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
    </header>

    <main id="top" className="page-enter">
      <section className="hero section-wrap">
        <motion.div className="hero-copy" initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{duration:.7}}>
          <div className="eyebrow"><span className="eyebrow-dot"/> DIGITAL CREATOR · INDIA</div>
          <h1>Little moments,<br/><em>lovingly</em> curated.</h1>
          <p className="hero-sub">Beauty, lifestyle, fashion & skincare — sharing the things I love and the stories behind them.</p>
          <div className="hero-actions"><a className="button button-dark" href={gmailComposeUrl} target="_blank" rel="noopener noreferrer">Work with me <ArrowUpRight size={17}/></a><a className="button button-light" href="#work">Explore my world <ArrowDown size={16}/></a></div>
          <div className="hero-foot"><span>CREATING WITH A LITTLE HEART <Heart size={13}/></span><span>SCROLL TO EXPLORE ↓</span></div>
        </motion.div>
        <motion.div className="hero-visual" initial={{opacity:0,scale:.96,rotate:2}} animate={{opacity:1,scale:1,rotate:0}} transition={{duration:.9,delay:.15}}>
          <div className="hero-image-frame"><img src={photos.hero} decoding="async" onContextMenu={(e)=>e.preventDefault()} draggable={false} alt="Neya Shree V. portrait"/><span className="image-label">a little bit of neya ♡</span></div>
          <div className="floating-note note-top">beauty, but make it you ✿</div><div className="floating-note note-bottom">currently romanticising<br/>the little things</div>
          <div className="sun-stamp"><Sparkles size={21}/><span>GOOD<br/>THINGS<br/>AHEAD</span></div>
        </motion.div>
      </section>

      <section className="reels-section" id="reels">
        <div className="section-wrap">
          <div className="section-kicker">01 / A LITTLE SCROLL THROUGH MY WORLD</div>
          <div className="reels-heading"><h2>Little stories,<br/><em>one reel at a time.</em></h2><p>A few moments from my world. Press play and enjoy.</p></div>
          <div className="reel-fan" aria-label="Featured Instagram reels">
            {reels.map((reel, i) => <ReelCard reel={reel} index={i} key={reel.title} onOpen={setOpenReel} paused={openReel !== null} />)}
          </div>
          <div className="reels-cta"><a className="button button-ivory" href={instagram} target="_blank" rel="noopener noreferrer">Watch on Instagram <Instagram size={16}/></a></div>
        </div>
      </section>

      <div className="ticker" aria-label="Content categories"><div className="ticker-track">{Array.from({length:2}).map((_,i)=><React.Fragment key={i}><span>BEAUTY</span><i>✳</i><span>SKINCARE</span><i>✳</i><span>FASHION</span><i>✳</i><span>LIFESTYLE</span><i>✳</i><span>EVERYDAY MAGIC</span><i>✳</i></React.Fragment>)}</div></div>

      <Insights />

      <section className="intro section-wrap" id="about">
        <div className="section-kicker">03 / A LITTLE INTRODUCTION</div>
        <div className="intro-grid"><h2>Hi, I'm Neya.<br/><em>Your internet</em><br/>girl next door.</h2><div className="intro-text"><p className="lead">A creator finding beauty in the everyday — one outfit, one skincare ritual and one little story at a time.</p><p>I'm Neya Shree V., and this is my little corner of the internet. I love exploring beauty, fashion, skincare and lifestyle, then turning the moments I enjoy into content that feels warm, honest and relatable.</p><a className="text-link" href={instagram} target="_blank" rel="noopener noreferrer">A peek at my Instagram <ArrowUpRight size={16}/></a></div></div>
      </section>

      <section className="work-section" id="work"><div className="section-wrap"><div className="section-heading"><div><div className="section-kicker">04 / THINGS I CREATE</div><h2>A few things<br/><em>from my camera roll.</em></h2></div><p>Little snippets of my world, from beauty favourites to everyday adventures.</p></div>
        <div className="work-grid">{work.map((item,i)=><motion.article className={`work-card work-card-${i+1}`} key={item.title} initial={{opacity:0,y:25}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.15}} transition={{duration:.5,delay:i*.08}}><a href={instagram} target="_blank" rel="noopener noreferrer" className="work-image"><img src={item.image} alt={item.title}/><span className="work-arrow"><ArrowUpRight size={20}/></span></a><div className="work-meta"><span>{item.category}</span><span>0{i+1}</span></div><h3>{item.title}</h3><p>{item.note}</p></motion.article>)}</div>
        <div className="center-link"><a className="button button-outline" href={instagram} target="_blank" rel="noopener noreferrer">See more on Instagram <Instagram size={16}/></a></div>
      </div></section>

      <section className="creator-note section-wrap"><div className="note-image"><img src={photos.portrait} alt="Neya Shree V. portrait"/><span className="photo-caption">just being me ✿</span></div><div className="note-copy"><div className="section-kicker">05 / THE PERSON BEHIND THE POSTS</div><h2>Not just pretty pictures.<br/><em>Little pieces of life.</em></h2><p>I believe the best content feels like a conversation — genuine, thoughtful and a little imperfect. I'm at the beginning of my creator journey, excited to learn, experiment and connect with people and brands who love the same things.</p><div className="signature">with love, neya <Heart size={17}/></div></div></section>

            <section className="collab section-wrap"><div className="collab-flower">✳</div><div className="section-kicker">06 / OPEN TO LOVELY THINGS</div><h2>Have a little<br/><em>something in mind?</em></h2><p>I'd love to hear about your brand, your idea or a project we could make special together.</p><a className="button button-dark" href={gmailComposeUrl} target="_blank" rel="noopener noreferrer">Let's create together <ArrowUpRight size={17}/></a></section>

      <footer className="footer" id="contact">
        <div className="footer-content">
          <h2>Let's work together</h2>
          <p>
            Have a brand, a product or a creative idea in mind?
            I'd love to hear from you and create something lovely together.
          </p>

          <a
            className="footer-contact-button"
            href={gmailComposeUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Contact me <ArrowUpRight size={18} />
          </a>

          <div className="footer-instagram">
            Or DM me on{" "}
            <a href={instagram} target="_blank" rel="noopener noreferrer">
              Instagram @neya_jpeg
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <nav className="footer-nav" aria-label="Footer navigation">
            <a href="#work">Work</a>
            <a href="#reels">Reels</a>
            <a href="#insights">Insights</a>
            <a href="#about">About</a>
            <a href="#contact">Contact</a>
          </nav>

          <p className="footer-copyright">
            © 2026 Neya Shree V. ·{" "}
            <a href={instagram} target="_blank" rel="noopener noreferrer">
              @neya_jpeg
            </a>
          </p>
        </div>
      </footer>
    </main>
    {openReel !== null && <ReelModal index={openReel} onClose={closeReel} onNav={navReel} />}
  </>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>);

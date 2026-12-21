import { ArrowDownRight, ArrowRight, Search, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Landing() {
  return (
    <main className="landing">
      <header className="landing-nav">
        <Link to="/" className="brand"><span className="brand-mark">L</span> lostlink</Link>
        <nav><a href="#how-it-works">How it works</a><Link to="/login">Sign in</Link><Link className="nav-cta" to="/register">Get started <ArrowRight size={15} /></Link></nav>
      </header>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="live-dot" /> A little help goes a long way</div>
          <h1>Lost something?<br /><em>Let’s find it together.</em></h1>
          <p>Good things have a way of finding their way home. Connect with your campus community and reunite with what matters.</p>
          <div className="hero-actions"><Link to="/register" className="button-primary">Find your item <ArrowRight size={17} /></Link><Link to="/explore" className="button-text">Browse found items <ArrowDownRight size={17} /></Link></div>
          <div className="trust-line"><ShieldCheck size={17} /> A trusted space for your campus community</div>
        </div>
        <div className="hero-art" aria-label="Illustration of community members reconnecting with a lost bag">
          <div className="art-glow" />
          <div className="art-card art-note"><span className="note-icon"><Search size={20} /></span><span><b>Found near the library</b><small>Black canvas backpack</small></span><span className="note-check">✓</span></div>
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <div className="person person-left"><div className="person-head" /><div className="person-body" /></div>
          <div className="bag"><div className="bag-handle" /><div className="bag-pocket" /><Sparkles className="bag-sparkle" size={18} /></div>
          <div className="person person-right"><div className="person-head" /><div className="person-body" /></div>
          <div className="art-caption">Small moments. Big relief.</div>
        </div>
      </section>
      <section className="intro-strip" id="how-it-works">
        <span>01 — Tell us what’s missing</span><span>02 — Find your match</span><span>03 — Bring it home</span>
      </section>
      <footer className="landing-footer"><span>© {new Date().getFullYear()} LostLink</span><span>Lost Something? Let’s Find It Together.</span><Link to="/explore">Explore reports <ArrowRight size={14} /></Link></footer>
    </main>
  );
}

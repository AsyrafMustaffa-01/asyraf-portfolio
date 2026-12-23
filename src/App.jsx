import { ArrowDown, ArrowUpRight, Github, Linkedin, Menu } from "lucide-react";
import EngineeringGridSection from "./components/EngineeringGridSection.jsx";
import InteractiveLabSection from "./components/InteractiveLabSection.jsx";
import { PROJECTS_REGISTRY } from "./registry/projects.config.js";

const enabledProjects = PROJECTS_REGISTRY.filter((project) => project.enabled);
const interactiveProjects = enabledProjects.filter((project) => project.section === "interactive-lab");
const engineeringProjects = enabledProjects.filter((project) => project.section === "engineering-grid");

export default function App() {
  return (
    <main>
      <header className="site-header page-wrap">
        <a className="brand" href="#home" aria-label="Asyraf Mustaffa home"><span className="brand-mark">A</span><span>ASYRAF MUSTAFFA<span className="brand-dot">.</span></span></a>
        <nav className="main-nav" aria-label="Main navigation"><a href="#lab">Selected work</a><a href="#engineering">Engineering</a><a href="#about">About</a></nav>
        <a className="contact-link" href="mailto:asyraf.mus01@gmail.com">Let’s talk <ArrowUpRight size={15} /></a>
        <button className="mobile-menu" aria-label="Open menu"><Menu size={20} /></button>
      </header>
      <section className="hero page-wrap" id="home">
        <div className="hero-copy">
          <p className="eyebrow"><span className="availability-dot" /> DATA · ENGINEERING · APPLIED AI</p>
          <h1>Building useful things<br />with <span>data &amp; intent.</span></h1>
          <p className="hero-description">I turn messy, complex problems into clear systems — from data platforms to decision tools that make a difference.</p>
          <div className="hero-actions"><a className="button-primary" href="#lab">Explore my work <ArrowDown size={16} /></a><a className="button-quiet" href="mailto:asyraf.mus01@gmail.com">Get in touch <ArrowUpRight size={15} /></a></div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" /><div className="art-center">A<span>.</span></div>
          <span className="orbit-label label-data">DATA / 01</span><span className="orbit-label label-systems">SYSTEMS / 02</span><span className="orbit-label label-impact">IMPACT / 03</span>
          <div className="art-caption"><span>01 — 04</span><span>Turning signals<br />into progress</span></div>
        </div>
        <div className="hero-footnote"><span>KUALA LUMPUR, MY</span><span>SCROLL TO EXPLORE <ArrowDown size={13} /></span><span>AVAILABLE FOR SELECT PROJECTS</span></div>
      </section>
      {interactiveProjects.length > 0 && <InteractiveLabSection projects={interactiveProjects} />}
      {engineeringProjects.length > 0 && <EngineeringGridSection projects={engineeringProjects} />}
      <section className="about-section page-wrap" id="about">
        <div className="about-label"><p className="eyebrow">03 / A little about me</p><h2>Curiosity, with<br />a practical streak.</h2></div>
        <div className="about-copy"><p>I’m Asyraf Mustaffa — a data-focused builder interested in the useful space between analysis and action. I enjoy working across the stack: understanding a problem, shaping the data, and building a thoughtful way to use it.</p><div className="about-links"><a href="https://github.com/AsyrafMustaffa-01" target="_blank" rel="noreferrer"><Github size={16} /> GitHub <ArrowUpRight size={14} /></a><a href="https://www.linkedin.com/in/asyraf-mustaffa-0513151b2/" target="_blank" rel="noreferrer"><Linkedin size={16} /> LinkedIn <ArrowUpRight size={14} /></a></div></div>
      </section>
      <footer className="site-footer page-wrap"><a className="brand" href="#home"><span className="brand-mark">A</span><span>ASYRAF MUSTAFFA<span className="brand-dot">.</span></span></a><span>Thoughtful work. Measurable impact.</span><span>© {new Date().getFullYear()} ASYRAF MUSTAFFA</span></footer>
    </main>
  );
}

import {features} from "@/lib/features";
import {Sculpture} from "@/components/Sculpture";
import {PauseButton} from "@/components/Living";
import Link from "next/link";
import Image from "next/image";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Download, Github, Mail, MapPin, MoveUpRight, Sparkles } from "lucide-react";
import { profile, research, capabilities, experience } from "@/content/profile";
import { featuredProjects } from "@/content/projects";
import { ProjectCard } from "@/components/ProjectCard";
import { SectionHead } from "@/components/SectionHead";
import { HeroName } from "@/components/HeroName";
import { ContactBanner } from "@/components/ContactBanner";
import { asset } from "@/lib/paths";

export default function Home(){return <>
 <section className="hero-section"><div className="wrap">
   <div className="hero-stage">
     <div className="hero-copy">
       <div className="hero-availability"><span className="online-dot"/> {profile.availability}</div>
       <div className="hero-display">
         <HeroName/>
         <svg className="hero-asterisk" aria-hidden="true" viewBox="0 0 100 100">
           {Array.from({ length: 4 }, (_, i) => <rect key={i} x="42" y="2" width="16" height="96" rx="8" fill="currentColor" transform={`rotate(${i*45+12} 50 50)`}/>)}
         </svg>
       </div>
       <div className="hero-coordinate">AI Engineering <ArrowUpRight size={19}/> Applied Research</div>
       <div className="hero-intro">
         <span className="vertical-stroke"/>
         <p>Hey, I’m Pooya. <span className="muted">I turn complex ideas into clear, working systems — from research prototypes to the tools people actually use.</span></p>
         <div className="hero-buttons">
           <Link prefetch={false} href="/work" className="button button-dark">Explore my work <ArrowUpRight size={18}/></Link>
           <Link prefetch={false} href="/about" className="button button-outline">More about me <ArrowRight size={18}/></Link>
         </div>
       </div>
     </div>
     <div className="portrait-stage">{features.sculpture&&<Sculpture/>}<i className="clay-cube" aria-hidden="true">λ</i>
       <div className="portrait-orbit" aria-hidden="true"/>
       <div className="hero-portrait">
         <div className="portrait-halo"/>
         <div className="portrait-image"><Image src={asset("profile.jpg")} alt="Pooya Barazandeh at the 2nd National Technology Olympiad" width={640} height={640} priority fetchPriority="high"/></div>
         <div className="portrait-label"><span>HELLO, WORLD.</span><span>FIG. 001 / POOYA</span></div>
         <div className="portrait-sticker">BUILT<br/>DIFFERENT <Sparkles size={17}/></div>
       </div>
       <i className="clay-ring" aria-hidden="true"/>
       <i className="clay-ball" aria-hidden="true"/>
     </div>
   </div>
   <div className="hero-bottom">
     <p><MapPin size={16}/> Based in Tehran, working everywhere</p>
     <a href="#selected-work">Scroll to explore <ArrowDownRight size={16}/></a>
     <div className="hero-links"><PauseButton/>
       <a href={profile.github} aria-label="GitHub profile" title="GitHub"><Github size={19}/></a>
       <a href={`mailto:${profile.email}`} aria-label="Email Pooya" title="Email"><Mail size={19}/></a>
       <a href={asset("CV.pdf")} download>Download CV <Download size={16}/></a>
     </div>
   </div>
 </div></section>
 <section className="manifesto"><div className="wrap manifesto-inner"><span className="manifesto-mark">✳</span><p>I work at the intersection of <strong>research</strong>, <strong>engineering</strong>, and <strong>curiosity</strong> — turning ambitious questions into things you can actually use.</p><div className="manifesto-tags"><span>INDEPENDENT MIND / COLLABORATIVE SPIRIT</span><span>AI & MACHINE LEARNING</span><span>PRODUCT DEVELOPMENT</span><span>EXPERIMENTAL THINKING</span></div></div></section>
 <section className="section work-section wrap" id="selected-work"><SectionHead number="01" eyebrow="SELECTED WORK" title={<>A few things I’ve <em>made.</em></>} description="Research-first thinking, product-minded execution. Each piece has a different problem worth solving." action={<Link href="/work" className="text-link">ALL PROJECTS <ArrowUpRight size={18}/></Link>}/><div className="project-grid">{featuredProjects.slice(0,4).map((p,i)=><ProjectCard key={p.id} project={p} index={i}/>)}</div><Link href="/work" className="all-projects-bar"><span>There’s more in the archive.</span><span>EXPLORE ALL {featuredProjects.length}+ FEATURED PROJECTS <ArrowUpRight size={20}/></span></Link></section>
 <section className="about-teaser"><div className="wrap about-teaser-grid"><div className="about-teaser-left"><p className="eyebrow">02 / A LITTLE ABOUT ME</p><h2>Curious by nature.<br/><em>Technical</em> by choice.</h2><p>I graduated from Amirkabir University of Technology in 2026, ranked first in a class of 72. My work moves between neural networks, engineering teams, software systems and experiments.</p><Link className="button button-dark" href="/about">The longer story <ArrowUpRight size={18}/></Link></div><div className="about-teaser-right"><div className="about-stat-card"><span>01 / EDUCATION</span><strong>1st<span> / 72</span></strong><p>Amirkabir Computer Science<br/>Graduating class</p><span className="stat-asterisk">✳</span></div><div className="about-quote"><span className="quote-ornament">“</span><p>Understand the model.<br/>Build the system.<br/><em>Show the evidence.</em></p><span>MY WORKING PHILOSOPHY</span></div></div></div></section>
 <section className="section wrap capabilities-section"><SectionHead number="03" eyebrow="HOW I THINK & BUILD" title={<>Things I bring to <em>the table.</em></>} description="No skill percentages. Just areas of practice, supported by work you can inspect."/><div className="capability-list">{capabilities.map(c=><div key={c.id} className="capability-row"><span className="capability-id">{c.id}</span><div><h3>{c.title}</h3><p>{c.description}</p><div className="tag-list">{c.stack.map(s=><span key={s}>{s}</span>)}</div></div><ArrowUpRight size={23} aria-hidden="true"/></div>)}</div></section>
 <section className="timeline-teaser"><div className="wrap"><SectionHead number="04" eyebrow="THE JOURNEY" title={<>A few chapters <em>so far.</em></>} action={<Link className="text-link" href="/about">FULL EXPERIENCE <ArrowUpRight size={18}/></Link>}/><div className="timeline-mini">{experience.slice(0,3).map((x,i)=><a href={asset(`about/#experience-${i}`)} className="timeline-mini-row" key={x.position}><span>{x.period}</span><div><h3>{x.position}</h3><p>{x.organization}</p></div><ArrowUpRight size={20}/></a>)}</div><div className="lab-invite"><div><p className="eyebrow">SOMETHING TO PLAY WITH</p><h2>Not everything needs<br/>a serious name<span>.</span></h2><p>Explore a tiny neural network. Change the inputs. See what happens.</p><Link href="/lab" className="button button-light">Step inside the Lab <MoveUpRight size={18}/></Link></div><div className="lab-invite-art" aria-hidden="true"><div className="orb orbit-1"/><div className="orb orbit-2"/><div className="orb orbit-3"/><div className="orb orbit-4"/><span>01</span></div></div></div></section>
 <section className="wrap section"><p className="eyebrow">FURTHER EXPLORATION</p><div className="living-grid">
 {research.slice(0,2).map(r=><article key={r.title} className="living-card"><small>{r.eyebrow}</small><h3>{r.title}</h3><p>{r.body}</p><Link href="/research">Research profile →</Link></article>)}
 <article className="living-card"><small>OPEN CODE</small><h3>Inside the projects</h3><p>Explore the repositories behind {featuredProjects.slice(0,3).map(p=>p.title).join(", ")} and more.</p><Link href="/github">GitHub dashboard →</Link><Link href="/explore">Explore tools →</Link></article></div></section>
 <ContactBanner/>
 </>}

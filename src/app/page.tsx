import Link from "next/link";

import { ArrowUpRight, Download, MoveUpRight, Github, Mail, MapPin } from "lucide-react";
import { profile, capabilities, experience } from "@/content/profile";
import { featuredProjects } from "@/content/projects";
import { ProjectCard } from "@/components/ProjectCard";
import { SectionHead } from "@/components/SectionHead";
import { Sculpture } from "@/components/Sculpture";
import { ContactBanner } from "@/components/ContactBanner";
import { asset } from "@/lib/paths";

export default function Home(){return <>
 <section className="intro wrap">
   <div className="bio">
     <div className="status"><span/>{profile.availability}</div>
     <h1 aria-label={profile.name}>Pooya<br/>Barazandeh<span>.</span></h1>
     <h2>AI Engineer <i>&amp;</i> Applied Researcher</h2>
     <p>I build machine learning systems that turn research into working tools, from demand forecasting to document search.</p>
     <div className="intro-actions">
       <Link href="/work" className="button button-dark">Explore my work <ArrowUpRight size={18}/></Link>
       <a href={asset("CV.pdf")} download className="button button-outline">Download CV <Download size={16}/></a>
     </div>
     <div className="channels">
       <a href={profile.github} aria-label="GitHub"><Github size={20}/></a>
       <a href={`mailto:${profile.email}`} aria-label="Email Pooya"><Mail size={20}/></a>
       <span><MapPin size={15}/> Tehran, Iran</span>
     </div>
   </div>
   <Sculpture/>
 </section>
 <section className="work-section wrap" id="selected-work">
   <div className="work-title"><h2>Selected work<span>.</span></h2>
     <Link href="/work" className="text-link">All projects <ArrowUpRight size={18}/></Link>
   </div>
 <div className="project-grid">{featuredProjects.slice(0,4).map((p,i)=><ProjectCard key={p.id} project={p} index={i}/>)}</div><Link href="/work" className="all-projects-bar"><span>There’s more in the archive.</span><span>EXPLORE ALL {featuredProjects.length}+ FEATURED PROJECTS <ArrowUpRight size={20}/></span></Link></section>
 <section className="about-teaser"><div className="wrap about-teaser-grid"><div className="about-teaser-left"><p className="eyebrow">02 / A LITTLE ABOUT ME</p><h2>Curious by nature.<br/><em>Technical</em> by choice.</h2><p>I graduated from Amirkabir University of Technology in 2026, ranked first in a class of 72. My work moves between neural networks, engineering teams, software systems and experiments.</p><Link className="button button-dark" href="/about">The longer story <ArrowUpRight size={18}/></Link></div><div className="about-teaser-right"><div className="about-stat-card"><span>01 / EDUCATION</span><strong>1st<span> / 72</span></strong><p>Amirkabir Computer Science<br/>Graduating class</p><span className="stat-asterisk">✳</span></div><div className="about-quote"><span className="quote-ornament">“</span><p>Understand the model.<br/>Build the system.<br/><em>Show the evidence.</em></p><span>MY WORKING PHILOSOPHY</span></div></div></div></section>
 <section className="section wrap capabilities-section"><SectionHead number="03" eyebrow="HOW I THINK & BUILD" title={<>Things I bring to <em>the table.</em></>} description="No skill percentages. Just areas of practice, supported by work you can inspect."/><div className="capability-list">{capabilities.map(c=><div key={c.id} className="capability-row"><span className="capability-id">{c.id}</span><div><h3>{c.title}</h3><p>{c.description}</p><div className="tag-list">{c.stack.map(s=><span key={s}>{s}</span>)}</div></div><ArrowUpRight size={23} aria-hidden="true"/></div>)}</div></section>
 <section className="timeline-teaser"><div className="wrap"><SectionHead number="04" eyebrow="THE JOURNEY" title={<>A few chapters <em>so far.</em></>} action={<Link className="text-link" href="/about">FULL EXPERIENCE <ArrowUpRight size={18}/></Link>}/><div className="timeline-mini">{experience.slice(0,3).map(x=><div className="timeline-mini-row" key={x.position}><span>{x.period}</span><div><h3>{x.position}</h3><p>{x.organization}</p></div><ArrowUpRight size={20}/></div>)}</div><div className="lab-invite"><div><p className="eyebrow">SOMETHING TO PLAY WITH</p><h2>Not everything needs<br/>a serious name<span>.</span></h2><p>Explore a tiny neural network. Change the inputs. See what happens.</p><Link href="/lab" className="button button-light">Step inside the Lab <MoveUpRight size={18}/></Link></div><div className="lab-invite-art" aria-hidden="true"><div className="orb orbit-1"/><div className="orb orbit-2"/><div className="orb orbit-3"/><div className="orb orbit-4"/><span>01</span></div></div></div></section>
 <ContactBanner/>
 </>}

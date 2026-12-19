import LibraryLab from './lab/LibraryLab'
import './App.css'

const github = 'https://github.com/JTSmullen'
const linkedin = 'https://www.linkedin.com/in/joshua-smullen-8a31832b3/'

function App() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="shell site-header">
        <a className="brand" href="#main"><span aria-hidden="true">JS</span> Joshua Smullen</a>
        <nav aria-label="Main navigation"><a href="#lab">Lab</a><a href="#work">Work</a><a href="#experience">Experience</a><a href="#contact">Contact</a></nav>
      </header>
      <main id="main" className="shell">
        <section className="hero" aria-labelledby="intro">
          <p className="label">Backend engineering · Grove City CS ’27</p>
          <h1 id="intro">I build what happens <span>behind the app.</span></h1>
          <div className="hero-bottom">
            <p>I’m Josh. I build Java services, identity integrations, and tools that let AI work with real systems without giving it more access than it needs.</p>
            <div className="actions"><a className="button primary" href="#lab">Try the demos</a><a className="button secondary" href="#work">See selected work</a></div>
          </div>
          <div className="pixel-mark" aria-hidden="true">{Array.from({ length: 36 }, (_, i) => <span key={i} />)}</div>
        </section>

        <LibraryLab />

        <section id="work" className="section work" aria-labelledby="work-title">
          <div className="section-heading"><div><p className="label">Selected projects</p><h2 id="work-title">What I’ve built.</h2></div><p>Examples of what I owned, with the source and pull requests to back it up.</p></div>
          <article className="work-entry">
            <div><p className="label">Team capstone · Spring Boot / PostgreSQL / React</p><h3>MotherCare</h3></div>
            <div><p>A platform for mothers and counselors at a nonprofit pregnancy center. I moved both portals to Keycloak sign-in, kept their roles separate, and tied external identities to stable local user IDs.</p><p className="work-links"><a href="https://github.com/gcc-capstone/mother-care/pull/56">Read my sign-in PR</a><a href="https://github.com/AutoSprings/AutoAuth/pull/62">See the companion AutoAuth change</a></p></div>
          </article>
          <article className="work-entry">
            <div><p className="label">Personal project · Kafka / PostgreSQL / Spring AI</p><h3>AutoAgent</h3></div>
            <div><p>A queryable pipeline for satellite telemetry. Kafka feeds telemetry into PostgreSQL, and a Spring AI MCP tool lets an assistant query that data.</p><p className="work-links"><a href="https://github.com/JTSmullen/AutoAgent">View the source</a></p></div>
          </article>
        </section>

        <section id="experience" className="section experience" aria-labelledby="experience-title">
          <div><p className="label">Internships</p><h2 id="experience-title">In industry.</h2></div>
          <div className="timeline">
            <article><p className="label">Summer 2026</p><h3>Pennsylvania State Treasury</h3><p>Worked on identity and access management workflows and security automation.</p></article>
            <article><p className="label">Summer 2025</p><h3>Eurofins Environment Testing</h3><p>Built a read-only MCP server on Azure. It gave internal assistants one way to query five backend systems, with schema validation and access controls. I also contributed to .NET APIs and Angular features.</p></article>
          </div>
        </section>

        <section id="contact" className="section contact" aria-labelledby="contact-title">
          <div><p className="label">Available June 2027</p><h2 id="contact-title">Let’s talk.</h2><p>I’m looking for full-time backend, cloud, and integration roles, especially around D.C. and Northern Virginia.</p></div>
          <div className="actions"><a className="button primary" href={linkedin}>Connect on LinkedIn</a><a className="button secondary" href={github}>GitHub</a></div>
        </section>
      </main>
      <footer className="shell site-footer"><span>Joshua Smullen</span><a href="#main">Back to top</a></footer>
    </>
  )
}

export default App

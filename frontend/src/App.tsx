import './App.css'

const github = 'https://github.com/JTSmullen'
const linkedin = 'https://www.linkedin.com/in/joshua-smullen-8a31832b3/'

const projects = [
  {
    name: 'MotherCare',
    label: 'Team capstone',
    summary: 'A platform for mothers and counselors at a nonprofit pregnancy center.',
    detail: 'I worked on the sign-in flow, role boundaries for the two portals, and linking Keycloak identities to stable local user records.',
    stack: 'Spring Boot · PostgreSQL · React · Keycloak',
    href: 'https://github.com/gcc-capstone/mother-care',
  },
  {
    name: 'AutoAuth',
    label: 'Open-source library',
    summary: 'Reusable authentication and web security for Spring Boot.',
    detail: 'I made the security pieces independently configurable so apps can bring their own identity provider and still use the CSRF and CORS helpers.',
    stack: 'Java · Spring Security',
    href: 'https://github.com/AutoSprings/AutoAuth',
  },
  {
    name: 'AutoAgent',
    label: 'Personal project',
    summary: 'A queryable pipeline for satellite telemetry.',
    detail: 'Kafka feeds telemetry into PostgreSQL, and a Spring AI MCP tool gives an assistant a way to query the data.',
    stack: 'Java · Kafka · PostgreSQL · Spring AI',
    href: 'https://github.com/JTSmullen/AutoAgent',
  },
]

function App() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="shell site-header">
        <a className="brand" href="#main"><span aria-hidden="true">JS</span> Joshua Smullen</a>
        <nav aria-label="Main navigation">
          <a href="#work">Work</a>
          <a href="#experience">Experience</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main id="main" className="shell">
        <section className="hero" aria-labelledby="intro">
          <div>
            <p className="eyebrow">Software engineer · May 2027 CS grad</p>
            <h1 id="intro">I build the systems<br className="desktop-break" /> <em>behind the app.</em></h1>
            <p className="intro">I’m Josh, a computer science senior at Grove City College. I build backend APIs, identity integrations, and tools that give AI controlled access to real data.</p>
            <div className="actions">
              <a className="button primary" href="#work">Explore my work</a>
              <a className="button secondary" href={github}>GitHub</a>
            </div>
          </div>
          <figure className="blueprint">
            <svg viewBox="0 0 360 265" role="img" aria-labelledby="diagram-title diagram-description">
              <title id="diagram-title">Controlled access to data</title>
              <desc id="diagram-description">An AI assistant sends requests through a read-only MCP server to five backend systems. The server validates requests before querying data.</desc>
              <defs><pattern id="grid" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0v18" fill="none" stroke="#25333a" strokeWidth="1"/></pattern></defs>
              <rect width="360" height="265" fill="url(#grid)"/>
              <g stroke="#65928d" fill="none"><path d="M180 64v27m0 58v33m-112 21v-21h224v21M124 182v21m56-21v21m56-21v21"/></g>
              <g fill="#172729" stroke="#557c77"><rect x="110" y="20" width="140" height="44" rx="4"/><rect x="66" y="91" width="228" height="58" rx="4"/><rect x="53" y="203" width="30" height="25" rx="3"/><rect x="109" y="203" width="30" height="25" rx="3"/><rect x="165" y="203" width="30" height="25" rx="3"/><rect x="221" y="203" width="30" height="25" rx="3"/><rect x="277" y="203" width="30" height="25" rx="3"/></g>
              <g fill="#a3f1d6"><circle cx="180" cy="77" r="3"/><circle cx="180" cy="166" r="3"/></g>
              <g fill="#e6f2ee" textAnchor="middle" fontFamily="monospace" fontSize="14"><text x="180" y="47">AI assistant</text><text x="180" y="116">Read-only MCP server</text><text x="180" y="252">Five backend systems</text></g>
              <text x="180" y="136" fill="#a3f1d6" textAnchor="middle" fontFamily="monospace" fontSize="12">Validation · access controls</text>
            </svg>
            <figcaption>Architecture sketch · Eurofins internship</figcaption>
          </figure>
        </section>

        <section id="work" className="section" aria-labelledby="work-title">
          <p className="eyebrow">From the repos</p>
          <h2 id="work-title">Selected work</h2>
          <div className="project-grid">
            {projects.map((project) => (
              <article key={project.name} className="project">
                <p className="eyebrow">{project.label}</p>
                <h3>{project.name}</h3>
                <p className="summary">{project.summary}</p>
                <p>{project.detail}</p>
                <p className="stack">{project.stack}</p>
                <a className="text-link" href={project.href}>View {project.name} source</a>
              </article>
            ))}
          </div>
        </section>

        <section id="experience" className="section experience" aria-labelledby="experience-title">
          <div><p className="eyebrow">Internships</p><h2 id="experience-title">Industry experience</h2></div>
          <div className="timeline">
            <article>
              <p className="eyebrow">Summer 2026</p>
              <h3>Pennsylvania State Treasury</h3>
              <p>Worked on identity and access management workflows and security automation.</p>
            </article>
            <article>
              <p className="eyebrow">Summer 2025</p>
              <h3>Eurofins Environment Testing</h3>
              <p>Built and deployed a read-only MCP server on Azure that gave internal AI assistants one way to query five backend systems, with schema validation and access controls. I also contributed to .NET APIs and Angular features.</p>
            </article>
          </div>
        </section>

        <section id="contact" className="section contact" aria-labelledby="contact-title">
          <div><p className="eyebrow">Available June 2027</p><h2 id="contact-title">Let’s talk.</h2><p>I’m looking for full-time backend, cloud, and integration roles, especially around D.C. and Northern Virginia.</p></div>
          <a className="button primary" href={linkedin}>Connect on LinkedIn</a>
        </section>
      </main>
      <footer className="shell site-footer"><span>Joshua Smullen</span><a href={github}>GitHub</a></footer>
    </>
  )
}

export default App

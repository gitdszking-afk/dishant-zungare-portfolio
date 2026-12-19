import {
  PORTFOLIO_CANONICAL_URL,
  PORTFOLIO_COLLAB_PILLARS,
  PORTFOLIO_CORE_SKILLS,
  PORTFOLIO_FAQS,
  PORTFOLIO_SOCIAL_PROFILES,
} from "@/data/portfolio-seo";

/**
 * Semantic SSR summary rendered cleanly with `sr-only` so assistive technologies,
 * search engine crawlers, and AI answer engines can read the full text of canvas
 * scenes, interactive three-book folios, and verified links without altering visuals.
 */
export function SeoGeoSummary() {
  return (
    <article
      className="sr-only"
      aria-label="Dishant Zungare AI Builder Portfolio Summary"
    >
      <header>
        <h1>
          Dishant Zungare — AI Builder Portfolio (Automation Systems, Agentic Workflows &amp; AI Films)
        </h1>
        <p>
          Official portfolio of Dishant Zungare (Dishant AI Builder), a 19-year-old solo AI
          Builder from Ballarpur, Chandrapur, Maharashtra, India. Building autonomous AI
          automations, agentic workflows, conversational voice systems, interactive 3D websites,
          and cinematic AI films that run in production—documented solo and in public with zero fake
          hype.
        </p>
        <p>
          Canonical website:{" "}
          <a href={PORTFOLIO_CANONICAL_URL}>{PORTFOLIO_CANONICAL_URL}</a>
        </p>
      </header>

      <section aria-labelledby="seo-socials-heading">
        <h2 id="seo-socials-heading">Official Profiles &amp; Build-in-Public Channels</h2>
        <ul>
          {PORTFOLIO_SOCIAL_PROFILES.map((profile) => (
            <li key={profile.name}>
              <a href={profile.url}>
                {profile.name} ({profile.handle})
              </a>{" "}
              — {profile.summary}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="seo-skills-heading">
        <h2 id="seo-skills-heading">Core AI Stack &amp; Daily Capabilities</h2>
        <ul>
          {PORTFOLIO_CORE_SKILLS.map((skill) => (
            <li key={skill}>{skill}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="seo-collabs-heading">
        <h2 id="seo-collabs-heading">Brand Collaborations &amp; Production Pillars</h2>
        <ol>
          {PORTFOLIO_COLLAB_PILLARS.map((pillar) => (
            <li key={pillar.title}>
              <strong>{pillar.title}:</strong> {pillar.description}
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="seo-faq-heading">
        <h2 id="seo-faq-heading">Frequently Asked Questions about Dishant Zungare</h2>
        <dl>
          {PORTFOLIO_FAQS.map((faq) => (
            <div key={faq.question}>
              <dt>{faq.question}</dt>
              <dd>{faq.answer}</dd>
            </div>
          ))}
        </dl>
      </section>
    </article>
  );
}

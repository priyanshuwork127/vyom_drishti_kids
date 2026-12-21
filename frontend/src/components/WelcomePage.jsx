import './WelcomePage.css';

const STAR_COUNT = 38;

function Rocket() {
  return (
    <svg className="welcome-rocket-art" viewBox="0 0 92 116" role="img" aria-label="A little rocket flying through space">
      <path className="welcome-rocket-flame" d="M45 79c-1 13-9 20-10 29 8-4 14-9 16-18 3 8 8 13 15 16-2-12-5-21-14-28z" />
      <path d="M47 8c-13 12-22 31-23 51l20 20 24-19C68 40 60 20 47 8z" fill="#f7f4ff" stroke="#b8b2ff" strokeWidth="3" />
      <path d="m25 54-14 18 18-3M68 50l14 17-18-2" fill="#7773e8" stroke="#c5c2ff" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="48" cy="42" r="9" fill="#4cdcf5" stroke="#8cf0ff" strokeWidth="4" />
      <path d="M46 9c-9 13-14 25-16 38" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".8" />
    </svg>
  );
}

function Satellite() {
  return (
    <svg className="welcome-satellite-art" viewBox="0 0 118 68" role="img" aria-label="A satellite orbiting a planet">
      <g fill="none" stroke="#c5c8ff" strokeWidth="3" strokeLinejoin="round">
        <path d="M48 33 35 20m34 28 13 13M42 26l-8 8 16 16 8-8z" />
        <path d="m30 17-15-9-8 8 10 15m55 27 15 9 8-8-10-15" fill="#535dbe" />
        <path d="m50 33 8-8 15 15-8 8z" fill="#f5cb59" />
        <path d="m58 25 12-12m-5 18 13-2m-22 18-2 13" stroke="#83eaff" />
      </g>
      <circle cx="70" cy="13" r="2" fill="#fff" />
    </svg>
  );
}

export default function WelcomePage({ onLogin, onSignUp }) {
  const stars = Array.from({ length: STAR_COUNT }, (_, index) => ({
    left: `${(index * 47 + 9) % 100}%`,
    top: `${(index * 67 + 13) % 100}%`,
    delay: `${(index % 9) * -0.43}s`,
    size: `${index % 7 === 0 ? 3 : 1 + (index % 2)}px`,
  }));

  return (
    <main className="welcome-page">
      <div className="welcome-nebula welcome-nebula-one" aria-hidden="true" />
      <div className="welcome-nebula welcome-nebula-two" aria-hidden="true" />
      <div className="welcome-starfield" aria-hidden="true">
        {stars.map((star, index) => (
          <span
            className="welcome-star"
            key={index}
            style={{ left: star.left, top: star.top, animationDelay: star.delay, width: star.size, height: star.size }}
          />
        ))}
      </div>
      <div className="welcome-dust welcome-dust-one" aria-hidden="true" />
      <div className="welcome-dust welcome-dust-two" aria-hidden="true" />

      <header className="welcome-header">
        <a className="welcome-wordmark" href="#welcome" aria-label="Vyom Drishti welcome">
          <span className="welcome-wordmark-orbit" aria-hidden="true">✦</span>
          <span>VYOM <strong>DRISHTI</strong></span>
        </a>
        <span className="welcome-header-note"><span /> MISSION CONTROL IS READY</span>
      </header>

      <section className="welcome-main" id="welcome" aria-labelledby="welcome-title">
        <div className="welcome-copy">
          <div className="welcome-eyebrow"><span className="welcome-eyebrow-star">✦</span> A UNIVERSE OF YOUR OWN</div>
          <h1 id="welcome-title">Ready for your<br /><span>next adventure?</span></h1>
          <p className="welcome-tagline">Your Space. Your Experiments.</p>
          <p className="welcome-description">Dream up a mission, explore distant worlds, and discover just how far your curiosity can take you.</p>
          <div className="welcome-actions">
            <button type="button" className="welcome-button welcome-button-primary" onClick={onLogin}>
              <span>Login</span><span className="welcome-button-arrow" aria-hidden="true">↗</span>
            </button>
            <button type="button" className="welcome-button welcome-button-secondary" onClick={onSignUp}>
              <span className="welcome-button-spark" aria-hidden="true">✦</span><span>Sign Up</span>
            </button>
          </div>
          <p className="welcome-prompt">Your next great discovery is waiting.</p>
        </div>

        <div className="welcome-scene" aria-label="Vyom Drishti cosmic eye surrounded by animated space objects">
          <div className="welcome-orbit-track welcome-orbit-track-one" aria-hidden="true">
            <span className="welcome-orbiting-planet welcome-orbiting-planet-blue" />
          </div>
          <div className="welcome-orbit-track welcome-orbit-track-two" aria-hidden="true">
            <span className="welcome-saturn"><span className="welcome-saturn-ring" /><span className="welcome-saturn-body" /></span>
          </div>
          <div className="welcome-logo-halo" aria-hidden="true" />
          <img
            className="welcome-logo"
            src="/images/vyom-drishti-logo.png"
            alt="Vyom Drishti cosmic eye logo"
          />
          <div className="welcome-satellite-orbit" aria-hidden="true"><Satellite /></div>
          <div className="welcome-rocket-trail" aria-hidden="true"><Rocket /></div>
          <span className="welcome-scene-spark welcome-scene-spark-one" aria-hidden="true">✦</span>
          <span className="welcome-scene-spark welcome-scene-spark-two" aria-hidden="true">✧</span>
        </div>
      </section>

      <footer className="welcome-footer">
        <span className="welcome-footer-rule" />
        <p>Explore <span>•</span> Experiment <span>•</span> Discover Space.</p>
        <span className="welcome-footer-rule" />
      </footer>
    </main>
  );
}

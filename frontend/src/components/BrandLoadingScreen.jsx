import './BrandLoadingScreen.css';

export default function BrandLoadingScreen() {
  return (
    <main className="brand-loading-screen" role="status" aria-live="polite" aria-label="Loading Vyom Drishti">
      <div className="brand-loading-content">
        <img
          className="brand-loading-logo"
          src="/images/vyom-drishti-logo.png"
          alt="Vyom Drishti — Your Space. Your Experiments."
        />
        <span className="brand-loading-indicator" aria-hidden="true" />
        <span className="brand-loading-label">Preparing your space dashboard…</span>
      </div>
    </main>
  );
}

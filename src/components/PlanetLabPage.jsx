import { useState } from 'react';
import { ArrowLeft, Globe } from 'lucide-react';
import { PLANETS_DATA } from '../data/planetsData';
import PlanetSelector from './PlanetSelector';
import PlanetVisualizer from './PlanetVisualizer';
import PlanetDetailsCard from './PlanetDetailsCard';
import PlanetComparison from './PlanetComparison';
import './PlanetLabPage.css';

function getInitialPlayState() {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  return true;
}

export default function PlanetLabPage({ onBackToHome }) {
  const [selectedPlanetId, setSelectedPlanetId] = useState('earth');
  const [isPlaying, setIsPlaying] = useState(getInitialPlayState);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [comparePlanetAId, setComparePlanetAId] = useState('earth');
  const [comparePlanetBId, setComparePlanetBId] = useState('jupiter');

  const selectedPlanet =
    PLANETS_DATA.find((planet) => planet.id === selectedPlanetId) || PLANETS_DATA[2];

  const handleComparePlanet = (planetId) => {
    setComparePlanetAId(planetId);
    if (planetId === comparePlanetBId) {
      const fallback = PLANETS_DATA.find((planet) => planet.id !== planetId);
      if (fallback) {
        setComparePlanetBId(fallback.id);
      }
    }

    const comparisonElement = document.getElementById('planet-comparison');
    if (comparisonElement) {
      comparisonElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSwapPlanets = () => {
    setComparePlanetAId(comparePlanetBId);
    setComparePlanetBId(comparePlanetAId);
  };

  return (
    <div className="planet-lab-page">
      <div className="container">
        <div className="planet-lab-topbar">
          <button
            type="button"
            className="btn-back-home"
            onClick={onBackToHome}
          >
            <ArrowLeft size={18} aria-hidden="true" />
            <span>Back to Home</span>
          </button>

          <div className="planet-lab-badge">
            <Globe size={15} aria-hidden="true" />
            <span>Planet Lab • 8 Worlds to Explore</span>
          </div>
        </div>

        <header className="planet-lab-hero">
          <h1 className="planet-lab-title">
            Explore Our <span className="planet-lab-title-accent">Solar System</span>
          </h1>
          <p className="planet-lab-subtitle">
            Tap any planet to watch it spin, discover its cosmic measurements, and compare two worlds side by side!
          </p>
        </header>

        <PlanetSelector
          planets={PLANETS_DATA}
          selectedPlanetId={selectedPlanet.id}
          onSelectPlanet={setSelectedPlanetId}
        />

        <div className="planet-lab-workspace">
          <PlanetVisualizer
            planet={selectedPlanet}
            isPlaying={isPlaying}
            onTogglePlay={() => setIsPlaying((prev) => !prev)}
            speedMultiplier={speedMultiplier}
            onChangeSpeed={setSpeedMultiplier}
          />

          <PlanetDetailsCard
            planet={selectedPlanet}
            onComparePlanet={handleComparePlanet}
          />
        </div>

        <PlanetComparison
          planets={PLANETS_DATA}
          planetAId={comparePlanetAId}
          planetBId={comparePlanetBId}
          onChangePlanetA={setComparePlanetAId}
          onChangePlanetB={setComparePlanetBId}
          onSwapPlanets={handleSwapPlanets}
        />
      </div>
    </div>
  );
}

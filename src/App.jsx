import { useState } from 'react';
import { LABS_DATA } from './data/homeData';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import ExplorationLabs from './components/ExplorationLabs';
import MyMissions from './components/MyMissions';
import MyBadges from './components/MyBadges';
import Footer from './components/Footer';
import LabPreviewModal from './components/LabPreviewModal';
import PlanetLabPage from './components/PlanetLabPage';
import SatelliteLabPage from './components/SatelliteLabPage';
import './App.css';

function scrollToSection(sectionId) {
  const element = document.getElementById(sectionId);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [activeNavId, setActiveNavId] = useState('home');
  const [selectedLab, setSelectedLab] = useState(null);

  const goHome = (targetSectionId = null) => {
    setSelectedLab(null);
    setCurrentPage('home');
    setActiveNavId('home');

    if (targetSectionId) {
      window.requestAnimationFrame(() => {
        scrollToSection(targetSectionId);
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openPlanetLab = () => {
    setSelectedLab(null);
    setCurrentPage('planet-lab');
    setActiveNavId('planet-lab');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openSatelliteLab = () => {
    setSelectedLab(null);
    setCurrentPage('satellite-lab');
    setActiveNavId('satellite-lab');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (item) => {
    if (item.id === 'home') {
      goHome();
      return;
    }

    if (item.id === 'planet-lab') {
      openPlanetLab();
      return;
    }

    if (item.id === 'satellite-lab') {
      openSatelliteLab();
      return;
    }

    setActiveNavId(item.id);
    if (currentPage !== 'home') {
      setCurrentPage('home');
      window.requestAnimationFrame(() => {
        scrollToSection(item.sectionId);
      });
    } else {
      scrollToSection(item.sectionId);
    }

    if (item.labId) {
      const matchedLab = LABS_DATA.find((lab) => lab.id === item.labId);
      if (matchedLab) {
        setSelectedLab(matchedLab);
      }
    }
  };

  const handleSelectLab = (lab) => {
    if (lab.id === 'planet-lab') {
      openPlanetLab();
      return;
    }
    if (lab.id === 'satellite-lab') {
      openSatelliteLab();
      return;
    }
    setSelectedLab(lab);
  };

  const handleCloseModal = () => {
    setSelectedLab(null);
    setActiveNavId(
      currentPage === 'planet-lab' || currentPage === 'satellite-lab'
        ? currentPage
        : 'home'
    );
  };

  const handleDiscoverSpace = () => {
    const discoverLab = LABS_DATA.find((lab) => lab.id === 'discover-space');
    if (discoverLab) {
      setActiveNavId('learn');
      setSelectedLab(discoverLab);
    }
  };

  const handleJumpToHomeSection = (sectionId) => {
    if (currentPage !== 'home') {
      goHome(sectionId);
      return;
    }
    setSelectedLab(null);
    setActiveNavId('home');
    scrollToSection(sectionId);
  };

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <Navbar
        activeNavId={activeNavId}
        onNavigate={handleNavigate}
        onOpenBadges={() => handleJumpToHomeSection('badges')}
      />

      <main id="main-content" className="main-content" tabIndex={-1}>
        {currentPage === 'planet-lab' ? (
          <PlanetLabPage onBackToHome={() => goHome()} />
        ) : currentPage === 'satellite-lab' ? (
          <SatelliteLabPage onBackToHome={() => goHome()} />
        ) : (
          <>
            <HeroSection
              onStartExploring={() => scrollToSection('labs')}
              onDiscoverSpace={handleDiscoverSpace}
            />
            <ExplorationLabs onSelectLab={handleSelectLab} />
            <MyMissions />
            <MyBadges />
          </>
        )}
      </main>

      <Footer
        onNavigate={handleNavigate}
        onJumpToSection={handleJumpToHomeSection}
      />

      <LabPreviewModal lab={selectedLab} onClose={handleCloseModal} />
    </div>
  );
}

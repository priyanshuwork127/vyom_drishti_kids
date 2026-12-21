import { useEffect, useState } from 'react';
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
import SolarSystemPlayground from './pages/SolarSystemPlayground';
import RocketBuilderPage from './pages/RocketBuilderPage';
import RocketLaunchPage from './pages/RocketLaunchPage';
import AdminDashboard from './pages/AdminDashboard';
import KidDashboard from './pages/KidDashboard';
import LearnPage from './pages/LearnPage';
import ExperimentsPage from './pages/ExperimentsPage';
import AuthModal from './components/AuthModal';
import BrandLoadingScreen from './components/BrandLoadingScreen';
import WelcomePage from './components/WelcomePage';
import { useAuth } from './context/AuthContext';
import './App.css';

function scrollToSection(sectionId) {
  const element = document.getElementById(sectionId);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

export default function App() {
  const { user, authLoading, logout } = useAuth();
  const [currentPage, setCurrentPage] = useState('home');
  const [activeNavId, setActiveNavId] = useState('home');
  const [selectedLab, setSelectedLab] = useState(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authSuccessMessage, setAuthSuccessMessage] = useState('');
  const [authScreen, setAuthScreen] = useState('welcome');

  useEffect(() => {
    if (!authSuccessMessage) return undefined;
    const timeoutId = window.setTimeout(() => setAuthSuccessMessage(''), 5000);
    return () => window.clearTimeout(timeoutId);
  }, [authSuccessMessage]);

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

  const openSolarPlayground = () => {
    setSelectedLab(null);
    setCurrentPage('solar-playground');
    setActiveNavId('planet-lab');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openRocketBuilder = () => {
    setSelectedLab(null);
    setCurrentPage('rocket-builder');
    setActiveNavId('satellite-lab');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openRocketLaunch = () => {
    setSelectedLab(null);
    setCurrentPage('rocket-launch');
    setActiveNavId('satellite-lab');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLearnPage = () => {
    setSelectedLab(null);
    setCurrentPage('learn');
    setActiveNavId('learn');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openExperimentsPage = () => {
    setSelectedLab(null);
    setCurrentPage('experiments');
    setActiveNavId('experiments');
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

    if (item.id === 'rocket-launch') {
      openRocketLaunch();
      return;
    }

    if (item.id === 'learn') {
      openLearnPage();
      return;
    }

    if (item.id === 'experiments') {
      openExperimentsPage();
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
    if (lab.id === 'discover-space') {
      openLearnPage();
      return;
    }
    if (lab.id === 'space-experiments') {
      openExperimentsPage();
      return;
    }
    setSelectedLab(lab);
  };

  const handleCloseModal = () => {
    setSelectedLab(null);
    setActiveNavId(
      currentPage === 'planet-lab' || currentPage === 'solar-playground'
        ? 'planet-lab'
        : currentPage === 'satellite-lab' || currentPage === 'rocket-builder' || currentPage === 'rocket-launch'
          ? 'satellite-lab'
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

  const openDashboardForRole = (targetUser = user) => {
    if (!targetUser) {
      setIsAuthOpen(true);
      return;
    }
    setSelectedLab(null);
    setCurrentPage(targetUser.role === 'admin' ? 'admin-dashboard' : 'kid-dashboard');
    setActiveNavId('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuthSuccess = (loggedInUser, successMessage = '') => {
    setIsAuthOpen(false);
    setAuthScreen('welcome');
    setAuthSuccessMessage(successMessage);
    openDashboardForRole(loggedInUser);
  };

  const handleLogout = async () => {
    await logout();
    setAuthScreen('welcome');
    goHome();
  };

  if (authLoading) {
    return <BrandLoadingScreen />;
  }

  if (!user) {
    if (authScreen === 'welcome') {
      return (
        <WelcomePage
          onLogin={() => setAuthScreen('login')}
          onSignUp={() => setAuthScreen('register')}
        />
      );
    }

    return (
      <div className="app-shell">
        <AuthModal
          key={authScreen}
          isGate
          isPage
          initialMode={authScreen}
          onBackToWelcome={() => setAuthScreen('welcome')}
          onSuccess={handleAuthSuccess}
        />
      </div>
    );
  }

  if (user.role === 'admin') {
    return (
      <div className="app-shell admin-app-shell">
        <a className="skip-link" href="#admin-main-content">
          Skip to admin content
        </a>
        {authSuccessMessage && (
          <div className="auth-success-toast" role="status" aria-live="polite">
            {authSuccessMessage}
          </div>
        )}
        <AdminDashboard onLogout={handleLogout} />
      </div>
    );
  }

  if (user.role !== 'kid') {
    return (
      <div className="app-shell">
        <AuthModal isGate onSuccess={handleAuthSuccess} />
      </div>
    );
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      {authSuccessMessage && (
        <div className="auth-success-toast" role="status" aria-live="polite">
          {authSuccessMessage}
        </div>
      )}

      <Navbar
        activeNavId={activeNavId}
        onNavigate={handleNavigate}
        onOpenBadges={() => handleJumpToHomeSection('badges')}
        authUser={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenDashboard={() => openDashboardForRole(user)}
        onLogout={handleLogout}
      />

      <main id="main-content" className="main-content" tabIndex={-1}>
        {currentPage === 'kid-dashboard' && user.role === 'kid' ? (
          <KidDashboard
            onOpenPlanetLab={openPlanetLab}
            onOpenSatelliteLab={openSatelliteLab}
            onOpenSolarPlayground={openSolarPlayground}
            onOpenRocketBuilder={openRocketBuilder}
            onOpenLearn={openLearnPage}
            onOpenExperiments={openExperimentsPage}
          />
        ) : currentPage === 'experiments' ? (
          <ExperimentsPage onBackToHome={() => goHome()} />
        ) : currentPage === 'learn' ? (
          <LearnPage onBackToHome={() => goHome()} />
        ) : currentPage === 'planet-lab' ? (
          <PlanetLabPage
            onBackToHome={() => goHome()}
            onOpenSolarPlayground={openSolarPlayground}
          />
        ) : currentPage === 'solar-playground' ? (
          <SolarSystemPlayground
            onBackToHome={() => goHome()}
            onBackToPlanetLab={openPlanetLab}
          />
        ) : currentPage === 'satellite-lab' ? (
          <SatelliteLabPage
            onBackToHome={() => goHome()}
            onOpenRocketBuilder={openRocketBuilder}
            onOpenRocketLaunch={openRocketLaunch}
          />
        ) : currentPage === 'rocket-builder' ? (
          <RocketBuilderPage
            onBackToHome={() => goHome()}
            onBackToSatelliteLab={openSatelliteLab}
            onOpenRocketLaunch={openRocketLaunch}
          />
        ) : currentPage === 'rocket-launch' ? (
          <RocketLaunchPage
            onBackToHome={() => goHome()}
            onBackToSatelliteLab={openSatelliteLab}
            onOpenRocketBuilder={openRocketBuilder}
          />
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

      {isAuthOpen && (
        <AuthModal
          onClose={() => setIsAuthOpen(false)}
          onSuccess={handleAuthSuccess}
        />
      )}
    </div>
  );
}

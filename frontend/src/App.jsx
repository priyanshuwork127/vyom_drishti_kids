import { useEffect, useState } from 'react';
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
import KidShell from './components/kid/KidShell';
import { useAuth } from './context/AuthContext';
import './App.css';

export default function App() {
  const { user, authLoading, logout } = useAuth();
  const [currentPage, setCurrentPage] = useState('kid-dashboard');
  const [kidTab, setKidTab] = useState('home');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authSuccessMessage, setAuthSuccessMessage] = useState('');
  const [authScreen, setAuthScreen] = useState('welcome');

  useEffect(() => {
    if (!authSuccessMessage) return undefined;
    const timeoutId = window.setTimeout(() => setAuthSuccessMessage(''), 5000);
    return () => window.clearTimeout(timeoutId);
  }, [authSuccessMessage]);

  const goHome = () => {
    setCurrentPage(user?.role === 'kid' ? 'kid-dashboard' : 'home');
    setKidTab('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openPlanetLab = () => {
    setCurrentPage('planet-lab');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openSatelliteLab = () => {
    setCurrentPage('satellite-lab');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openSolarPlayground = () => {
    setCurrentPage('solar-playground');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openRocketBuilder = () => {
    setCurrentPage('rocket-builder');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openRocketLaunch = () => {
    setCurrentPage('rocket-launch');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLearnPage = () => {
    setCurrentPage('learn');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openExperimentsPage = () => {
    setCurrentPage('experiments');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openDashboardForRole = (targetUser = user) => {
    if (!targetUser) {
      setIsAuthOpen(true);
      return;
    }
    setCurrentPage(targetUser.role === 'admin' ? 'admin-dashboard' : 'kid-dashboard');
    setKidTab('home');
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

  const handleKidSelectSection = (sectionId) => {
    if (sectionId === 'home') {
      setCurrentPage('kid-dashboard');
      setKidTab('home');
    } else if (sectionId === 'missions' || sectionId === 'badges' || sectionId === 'journey' || sectionId === 'feedback' || sectionId === 'knowledge') {
      setCurrentPage('kid-dashboard');
      setKidTab(sectionId);
    } else if (sectionId === 'learn') {
      setCurrentPage('learn');
    } else if (sectionId === 'experiments') {
      setCurrentPage('experiments');
    } else if (sectionId === 'planet-lab') {
      setCurrentPage('planet-lab');
    } else if (sectionId === 'satellite-lab') {
      setCurrentPage('satellite-lab');
    } else if (sectionId === 'rocket-builder') {
      setCurrentPage('rocket-builder');
    } else if (sectionId === 'solar-playground') {
      setCurrentPage('solar-playground');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleKidOpenLab = (labId) => {
    if (labId === 'planet-lab') openPlanetLab();
    else if (labId === 'satellite-lab') openSatelliteLab();
    else if (labId === 'rocket-builder') openRocketBuilder();
    else if (labId === 'rocket-launch') openRocketLaunch();
    else if (labId === 'solar-playground') openSolarPlayground();
    else if (labId === 'experiments') openExperimentsPage();
  };

  const activeKidSection =
    currentPage === 'kid-dashboard' ? kidTab : currentPage;

  return (
    <KidShell
      user={user}
      activeSection={activeKidSection}
      onSelectSection={handleKidSelectSection}
      onOpenLab={handleKidOpenLab}
      onLogout={handleLogout}
    >
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      {authSuccessMessage && (
        <div className="auth-success-toast" role="status" aria-live="polite">
          {authSuccessMessage}
        </div>
      )}

      {currentPage === 'experiments' ? (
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
        <KidDashboard
          activeTab={kidTab}
          onChangeTab={(nextTab) => {
            setCurrentPage('kid-dashboard');
            setKidTab(nextTab);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenPlanetLab={openPlanetLab}
          onOpenSatelliteLab={openSatelliteLab}
          onOpenSolarPlayground={openSolarPlayground}
          onOpenRocketBuilder={openRocketBuilder}
          onOpenLearn={openLearnPage}
          onOpenExperiments={openExperimentsPage}
        />
      )}

      {isAuthOpen && (
        <AuthModal
          onClose={() => setIsAuthOpen(false)}
          onSuccess={handleAuthSuccess}
        />
      )}
    </KidShell>
  );
}

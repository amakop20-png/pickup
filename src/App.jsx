import { useCallback, useEffect, useState } from 'react';
import Loader from './components/Loader.jsx';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import StreetSelector from './components/StreetSelector.jsx';
import HowItWorks from './components/HowItWorks.jsx';
import AccountSection from './components/AccountSection.jsx';
import FaqSection from './components/FaqSection.jsx';
import Footer from './components/Footer.jsx';
import PickupDetailsPage from './components/PickupDetailsPage.jsx';
import MissedPickupPage from './components/MissedPickupPage.jsx';
import CustomerPortal from './components/CustomerPortal.jsx';
import OperationsPage from './components/OperationsPage.jsx';
import AuthPage from './components/AuthPage.jsx';
import Dashboard from './components/Dashboard.jsx';
import ProfilePage from './components/ProfilePage.jsx';
import TrackerPage from './components/TrackerPage.jsx';

const LOADER_HOLD_MS = 450;
const LOADER_FADE_MS = 420;
const USER_STORAGE_KEY = 'pickup_user_profile';

function loadStoredUser() {
  try {
    const raw = window.localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function getInitialPage() {
  if (typeof window === 'undefined') return 'home';
  const hash = window.location.hash;
  if (hash === '#operations') return 'operations';
  if (hash === '#signup') return 'signup';
  if (hash === '#login') return 'login';
  if (hash === '#dashboard') return 'dashboard';
  if (hash === '#profile') return 'profile';
  if (hash === '#track') return 'track';
  return 'home';
}

function App() {
  const [showLoader, setShowLoader] = useState(true);
  const [isLoaderHiding, setIsLoaderHiding] = useState(false);
  const [loaderKey, setLoaderKey] = useState(0);
  const [heroReady, setHeroReady] = useState(false);

  const [activePage, setActivePage] = useState(getInitialPage);
  const [user, setUser] = useState(loadStoredUser);
  const [selectedStreet, setSelectedStreet] = useState(
    () => loadStoredUser()?.street || 'Aba Road',
  );
  const [activatedPass, setActivatedPass] = useState({
    active: false,
    code: '',
    streetName: 'Aba Road',
  });

  const dismissLoader = useCallback(() => {
    setIsLoaderHiding(true);
    setHeroReady(true);
  }, []);

  useEffect(() => {
    if (!isLoaderHiding) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setShowLoader(false);
    }, LOADER_FADE_MS);

    return () => window.clearTimeout(timer);
  }, [isLoaderHiding]);

  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash;
      if (hash === '#operations') setActivePage('operations');
      else if (hash === '#signup') setActivePage('signup');
      else if (hash === '#login') setActivePage('login');
      else if (hash === '#dashboard') setActivePage('dashboard');
      else if (hash === '#profile') setActivePage('profile');
      else if (hash === '#track') setActivePage('track');
    };
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  const navigateTo = useCallback((page, sectionId) => {
    setActivePage(page);

    const hashPages = new Set(['operations', 'signup', 'login', 'dashboard', 'profile', 'track']);
    if (hashPages.has(page)) {
      const nextHash = `#${page}`;
      if (window.location.hash !== nextHash) {
        window.history.replaceState(null, '', nextHash);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (
      window.location.hash === '#operations' ||
      window.location.hash === '#signup' ||
      window.location.hash === '#login' ||
      window.location.hash === '#dashboard' ||
      window.location.hash === '#profile' ||
      window.location.hash === '#track'
    ) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }

    if (page === 'home' && sectionId) {
      window.setTimeout(() => {
        document
          .getElementById(sectionId)
          ?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleAuthSuccess = useCallback(
    (profile) => {
      setUser(profile);
      setSelectedStreet(profile.street || 'Aba Road');
      try {
        window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(profile));
      } catch {
        // Ignore storage restrictions
      }
      navigateTo('dashboard');
    },
    [navigateTo],
  );

  const handleUpdateUser = useCallback((updatedProfile) => {
    setUser((prev) => {
      const merged = { ...(prev || {}), ...updatedProfile };
      try {
        window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(merged));
      } catch {
        // Ignore storage restrictions
      }
      return merged;
    });
  }, []);

  const handleLogout = useCallback(() => {
    setUser(null);
    try {
      window.localStorage.removeItem(USER_STORAGE_KEY);
    } catch {
      // Ignore storage restrictions
    }
    navigateTo('login');
  }, [navigateTo]);

  const handleOpenLoginLoader = useCallback(() => {
    setLoaderKey((prev) => prev + 1);
    setIsLoaderHiding(false);
    setShowLoader(true);
    setActivePage('activate');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleActivate = useCallback(({ streetName, code }) => {
    setSelectedStreet(streetName);
    setActivatedPass({
      active: true,
      code,
      streetName,
    });
  }, []);

  return (
    <>
      {showLoader && (
        <Loader
          key={loaderKey}
          isHiding={isLoaderHiding}
          holdDelayMs={LOADER_HOLD_MS}
          onSequenceComplete={dismissLoader}
        />
      )}

      {activePage !== 'operations' &&
        activePage !== 'signup' &&
        activePage !== 'login' &&
        activePage !== 'dashboard' &&
        activePage !== 'report' && (
          <Navbar
            holdDelayMs={LOADER_HOLD_MS}
            activePage={activePage}
            onNavigate={navigateTo}
            user={user}
          />
        )}

      <main>
        {activePage === 'home' && (
          <>
            <Hero isReady={heroReady} />
            <StreetSelector
              selectedStreet={selectedStreet}
              onSelectStreet={setSelectedStreet}
              onViewDetails={() => navigateTo('details')}
              onBookStreet={() => navigateTo('home', 'already-with-pickup')}
            />
            <HowItWorks holdDelayMs={LOADER_HOLD_MS} />
            <AccountSection
              selectedStreet={selectedStreet}
              onSelectStreet={setSelectedStreet}
              onOpenLoginLoader={handleOpenLoginLoader}
            />
            <FaqSection onOpenReport={() => navigateTo('report')} />
          </>
        )}

        {activePage === 'details' && (
          <PickupDetailsPage
            streetName={selectedStreet}
            onSelectStreet={setSelectedStreet}
            onBackHome={() => navigateTo('home', 'pickup-days')}
            onOpenReport={() => navigateTo('report')}
            onOpenActivate={() => navigateTo('activate')}
            isActivated={
              activatedPass.active &&
              activatedPass.streetName === selectedStreet
            }
          />
        )}

        {activePage === 'report' && (
          <Dashboard
            user={user}
            selectedStreet={selectedStreet}
            initialTab="report"
            onUpdateUser={handleUpdateUser}
            onSelectStreet={setSelectedStreet}
            onOpenReport={() => navigateTo('report')}
            onBackHome={() => navigateTo('home')}
            onLogout={handleLogout}
          />
        )}

        {activePage === 'activate' && (
          <CustomerPortal
            initialTab="activate"
            streetName={selectedStreet}
            onSelectStreet={setSelectedStreet}
            isActivated={activatedPass.active}
            activatedCode={activatedPass.code}
            onActivate={handleActivate}
            onBackHome={() => navigateTo('home')}
            onOpenReport={() => navigateTo('report')}
          />
        )}

        {activePage === 'operations' && (
          <OperationsPage
            selectedStreet={selectedStreet}
            onSelectStreet={setSelectedStreet}
            onBackHome={() => navigateTo('home')}
          />
        )}

        {(activePage === 'signup' || activePage === 'login') && (
          <AuthPage
            key={activePage}
            initialMode={activePage}
            selectedStreet={selectedStreet}
            onAuthSuccess={handleAuthSuccess}
            onBackHome={() => navigateTo('home')}
          />
        )}

        {activePage === 'dashboard' && (
          <Dashboard
            user={user}
            selectedStreet={selectedStreet}
            onUpdateUser={handleUpdateUser}
            onSelectStreet={setSelectedStreet}
            onOpenReport={() => navigateTo('report')}
            onBackHome={() => navigateTo('home')}
            onLogout={handleLogout}
          />
        )}

        {activePage === 'profile' && (
          <ProfilePage
            user={user}
            selectedStreet={selectedStreet}
            onUpdateUser={handleUpdateUser}
            onSelectStreet={setSelectedStreet}
            onBackDashboard={() => navigateTo('dashboard')}
            onBackHome={() => navigateTo('home')}
          />
        )}

        {activePage === 'track' && (
          <TrackerPage
            selectedStreet={selectedStreet}
            onSelectStreet={setSelectedStreet}
            onOpenReport={() => navigateTo('report')}
            onBackDashboard={user ? () => navigateTo('dashboard') : undefined}
            onBackHome={() => navigateTo('home')}
          />
        )}
      </main>

      {activePage !== 'operations' &&
        activePage !== 'signup' &&
        activePage !== 'login' &&
        activePage !== 'dashboard' &&
        activePage !== 'report' && <Footer onNavigate={navigateTo} />}
    </>
  );
}

export default App;

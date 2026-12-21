import React, { Suspense, useEffect, useState } from 'react';
import { AppStateProvider } from './context/AppStateContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Splash } from './scenes/Splash';
import { Opener } from './scenes/Opener';
import { BriefingStrip } from './components/BriefingStrip';
import { NightCityStage } from './scenes/NightCityStage';
import { TimelineAndJackIn } from './scenes/TimelineAndJackIn';
import { CrewAndContact } from './scenes/CrewAndContact';
import { JackInTerminal } from './components/JackInTerminal';
import { GlobalPolish } from './components/GlobalPolish';
import { CustomReticle } from './components/CustomReticle';

const DevSharpness = import.meta.env.DEV
  ? React.lazy(() => import('./dev/DevSharpness'))
  : null;

export const App: React.FC = () => {
  const [isDevSharpness, setIsDevSharpness] = useState(
    () => import.meta.env.DEV && window.location.hash === '#/dev/sharpness'
  );

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const onHash = () => setIsDevSharpness(window.location.hash === '#/dev/sharpness');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  if (import.meta.env.DEV && isDevSharpness && DevSharpness) {
    return (
      <AppStateProvider>
        <Suspense fallback={<div className="min-h-screen bg-[#050608]" />}>
          <DevSharpness />
        </Suspense>
      </AppStateProvider>
    );
  }

  return (
    <AppStateProvider>
      <GlobalPolish />
      <CustomReticle />
      <Splash />
      <JackInTerminal />
      <div className="min-h-screen flex flex-col bg-[#050608] text-[#EEF2F6] relative">
        <Navbar />

        <main className="flex-1">
          <Opener />
          <BriefingStrip />
          <NightCityStage />
          <TimelineAndJackIn />
          <CrewAndContact />
        </main>

        <Footer />
      </div>
    </AppStateProvider>
  );
};

export default App;

import React from 'react';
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

export const App: React.FC = () => {
  return (
    <AppStateProvider>
      <GlobalPolish />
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

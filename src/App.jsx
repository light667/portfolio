import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Scene from './components/Scene';
import { DetailProvider } from './components/DetailContext';
import About from './components/About';
import Services from './components/Services';
import Experience from './components/Experience';
import Projects from './components/Projects';
import Skills from './components/Skills';
import Achievements from './components/Achievements';
import Contact from './components/Contact';
import Footer from './components/Footer';
import CookieNotice from './components/CookieNotice';
import PrivacyPolicy from './components/PrivacyPolicy';
import TermsOfService from './components/TermsOfService';

const PortfolioPage = () => {
  return (
    <DetailProvider>
    <div className="min-h-screen bg-night" style={{ overflowX: 'clip' }}>
      <a
        href="#about"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        Aller au contenu
      </a>

      <Header />

      <main>
        <Scene>
          <About />
        </Scene>
        <Projects />
        <Services />
        <Experience />
        <Skills />
        <Achievements />
        <Contact />
      </main>

      <Footer />
      <CookieNotice />
    </div>
    </DetailProvider>
  );
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<PortfolioPage />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<TermsOfService />} />
      </Routes>
    </Router>
  );
}

export default App;

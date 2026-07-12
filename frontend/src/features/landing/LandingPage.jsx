import LandingNavbar from './components/LandingNavbar.jsx';
import HeroSection from './components/HeroSection.jsx';
import ProblemSolutionStrip from './components/ProblemSolutionStrip.jsx';
import FeatureShowcase from './components/FeatureShowcase.jsx';
import HowItWorks from './components/HowItWorks.jsx';
import RolesSection from './components/RolesSection.jsx';
import StatsStrip from './components/StatsStrip.jsx';
import FinalCtaBanner from './components/FinalCtaBanner.jsx';
import LandingFooter from './components/LandingFooter.jsx';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <LandingNavbar />
      <main>
        <HeroSection />
        <ProblemSolutionStrip />
        <FeatureShowcase />
        <HowItWorks />
        <RolesSection />
        <StatsStrip />
        <FinalCtaBanner />
      </main>
      <LandingFooter />
    </div>
  );
}

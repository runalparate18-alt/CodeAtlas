import { LandingHeader } from '../components/landing/LandingHeader';
import { HeroSection } from '../components/landing/HeroSection';
import { FeaturesSection } from '../components/landing/FeaturesSection';
import { WorkflowSection } from '../components/landing/WorkflowSection';
import { LandingFooter } from '../components/landing/LandingFooter';

/**
 * Public landing page for CodeAtlas.
 */
export function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <LandingHeader />
      <main className="flex-1">
        <HeroSection />
        <FeaturesSection />
        <WorkflowSection />
      </main>
      <LandingFooter />
    </div>
  );
}

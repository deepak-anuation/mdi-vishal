import HeroVideoBanner from './components/HeroVideoBanner';
import ManufacturerInquirySection from './components/ManufacturerInquirySection';
import Navbar from './components/Navbar';
import PatientAssistStrip from './components/PatientAssistStrip';
import { PatientBenefitsSection } from './components/PatientBenefitsSection';
import PinnedBenefitsShowcase from './components/PinnedBenefitsShowcase';
import SectionDiagonalTransition from './components/SectionDiagonalTransition';
import { WhatAreSpacersSection } from './components/WhatAreSpacersSection';

export default function App() {
  return (
    <div className="min-h-screen bg-white text-[#162768]">
      <Navbar />

      <main>
        <HeroVideoBanner />
        <SectionDiagonalTransition
          topColor="#0E1A47"
          bottomColor="#EFF6F8"
          variant="left-teal"
        />
        <PatientAssistStrip />
        <SectionDiagonalTransition
          topColor="#EFF6F8"
          bottomColor="#FFFFFF"
          variant="right-navy"
        />
        <WhatAreSpacersSection />
        <SectionDiagonalTransition
          topColor="#FFFFFF"
          bottomColor="#EEF3F9"
          variant="left-navy"
        />
        <PatientBenefitsSection />

        <SectionDiagonalTransition
          topColor="#EEF3F9"
          bottomColor="#FFFFFF"
          variant="right-slate"
        />
        
        <PinnedBenefitsShowcase />
        <SectionDiagonalTransition
          topColor="#FFFFFF"
          bottomColor="#EFF6F8"
          variant="center-split"
        />
        <ManufacturerInquirySection />
      </main>

      <footer className="border-t border-[#D8E4EE] bg-white py-10">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-6 sm:flex-row sm:items-center sm:justify-between sm:px-10 text-xs text-[#475C78]">
          <span className="font-display font-semibold text-[#162768]">
            MDI Plus® Respiratory Spacer System
          </span>
          <div className="flex items-center gap-6">
            <a href="#benefits" className="hover:text-[#0B8F81] transition-colors">
              Manufacturer Benefits
            </a>
            <a href="#patient-benefits" className="hover:text-[#0B8F81] transition-colors">
              Patient Benefits
            </a>
            <a href="#contact" className="hover:text-[#0B8F81] transition-colors">
              Licensing
            </a>
          </div>
          <span>© {new Date().getFullYear()} MDI Plus. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { IconMap } from '@/components/icons';
import type { TutorialStep } from '@/lib/game/types';

interface TutorialOverlayProps {
  steps: TutorialStep[];
  onClose: () => void;
}

export default function TutorialOverlay({ steps, onClose }: TutorialOverlayProps) {
  const [currentStep, setCurrentStep] = useState(0);

  const next = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-yellow/10 p-6 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-full max-w-md rounded-3xl border-4 border-black bg-white p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]"
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 transition-colors hover:bg-gray-100"
        >
          <IconMap.X size={20} className="text-black" />
        </button>

        <div className="mb-6 flex justify-center">
          <div className="inline-flex rounded-2xl border-2 border-black bg-brand-blue/10 p-4">
            <IconMap.HelpCircle size={48} className="text-brand-blue" />
          </div>
        </div>

        <div className="mb-8 flex h-24 items-center justify-center text-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={currentStep}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              className="text-lg font-black leading-tight text-gray-900"
            >
              {steps[currentStep].text}
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="flex flex-col gap-4">
          <div className="mb-2 flex justify-center gap-2">
            {steps.map((_, idx) => (
              <div
                key={idx}
                className={`h-2 rounded-full border-2 border-black transition-all ${
                  idx === currentStep ? 'w-8 bg-brand-orange' : 'w-2 bg-gray-200'
                }`}
              />
            ))}
          </div>

          <button
            onClick={next}
            className="w-full rounded-xl border-4 border-black bg-black py-4 font-black uppercase text-white shadow-[4px_4px_0px_0px_rgba(37,99,235,1)] transition-all hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(37,99,235,1)] active:translate-y-[2px] active:shadow-none"
          >
            {currentStep === steps.length - 1 ? 'ENTENDI!' : 'PRÓXIMO'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

import { AnimatePresence, motion } from 'motion/react';

export interface ShaftCutState {
  active: boolean;
  variant: 'kurokoma' | 'akakoma';
  kanji: string;
  caption: string;
}

interface ShaftCutOverlayProps {
  cut: ShaftCutState;
}

export function ShaftCutOverlay({ cut }: ShaftCutOverlayProps) {
  const isRed = cut.variant === 'akakoma';

  return (
    <AnimatePresence>
      {cut.active && (
        <motion.div
          key={`${cut.variant}-${cut.caption}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.12, ease: [0.16, 1, 0.3, 1] }}
          aria-hidden="true"
          className={`fixed inset-0 z-50 pointer-events-none flex items-center justify-center ${
            isRed ? 'bg-[#D90429] text-[#F5F5F0]' : 'bg-[#0A0A0A] text-[#F5F5F0]'
          }`}
        >
          <div className="max-w-xl px-8 text-center">
            <div className="font-mono text-xs tracking-[0.28em] uppercase opacity-80 mb-3">
              {isRed ? '赤駒 · AKAKOMA' : '黒駒 · KUROKOMA'}
            </div>
            <div className="font-display text-5xl sm:text-6xl font-semibold tracking-tight leading-none mb-4">
              {cut.kanji}
            </div>
            <p className="font-sans text-sm sm:text-base tracking-wide opacity-90">{cut.caption}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

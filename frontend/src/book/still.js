// Pages turn only where two of them are side by side and the visitor has not asked for less motion.
export const still = () => window.matchMedia('(prefers-reduced-motion: reduce), (max-width: 860px)').matches;

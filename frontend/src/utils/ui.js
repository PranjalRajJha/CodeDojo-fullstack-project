// Shared UI helpers
export const difficultyClass = (difficulty = '') => {
  switch (difficulty.toLowerCase()) {
    case 'easy': return 'text-easy';
    case 'medium': return 'text-medium';
    case 'hard': return 'text-hard';
    default: return 'text-base-content/60';
  }
};

export const capitalize = (s = '') => s.charAt(0).toUpperCase() + s.slice(1);

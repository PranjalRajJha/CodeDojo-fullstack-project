import { Heart } from 'lucide-react';

// Site-wide credit line, pinned to the bottom of short pages
function Footer({ className = '' }) {
  return (
    <footer className={`py-6 text-center text-sm text-base-content/50 ${className}`}>
      Made with{' '}
      <Heart size={14} className="inline -mt-0.5 fill-error text-error" aria-label="love" />{' '}
      by <span className="font-medium text-base-content/80">Pranjal</span>
    </footer>
  );
}

export default Footer;

import { NavLink } from 'react-router';
import { Code2 } from 'lucide-react';
import { APP_NAME } from '../config/site';

function Logo({ size = 'md' }) {
  const big = size === 'lg';
  return (
    <NavLink to="/" className="flex items-center gap-2 shrink-0">
      <span className={`grid place-items-center rounded-md bg-primary text-primary-content ${big ? 'h-10 w-10' : 'h-7 w-7'}`}>
        <Code2 size={big ? 22 : 16} strokeWidth={2.5} />
      </span>
      <span className={`font-semibold tracking-tight ${big ? 'text-2xl' : 'text-base'}`}>{APP_NAME}</span>
    </NavLink>
  );
}

export default Logo;

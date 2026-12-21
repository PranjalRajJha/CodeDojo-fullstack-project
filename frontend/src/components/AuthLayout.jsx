import Logo from './Logo';
import Footer from './Footer';

// Centred card used by the login and signup pages
function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen bg-base-200 flex flex-col items-center px-4 pt-[18vh] pb-6">
      <div className="mb-8"><Logo size="lg" /></div>
      <div className="w-full max-w-sm rounded-box border border-base-300 bg-base-100 p-7">
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-base-content/60">{subtitle}</p>}
        <div className="mt-6">{children}</div>
      </div>
      {footer && <div className="mt-6 text-sm text-base-content/60">{footer}</div>}
      <Footer className="mt-auto pt-10 pb-0" />
    </div>
  );
}

export default AuthLayout;

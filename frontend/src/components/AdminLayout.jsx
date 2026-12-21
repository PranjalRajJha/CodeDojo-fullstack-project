import Navbar from './Navbar';
import Footer from './Footer';

// Shared frame for every admin page: navbar + centred content area
function AdminLayout({ children }) {
  return (
    <div className="min-h-screen bg-base-200 flex flex-col">
      <Navbar />
      <main className="w-full max-w-6xl mx-auto px-4 py-8 flex-1">{children}</main>
      <Footer />
    </div>
  );
}

export default AdminLayout;

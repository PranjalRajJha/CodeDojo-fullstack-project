import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router';

function BackButton({ to = '/admin', text = 'Back' }) {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      onClick={() => navigate(to)}
      className="btn btn-ghost btn-sm gap-1.5 text-base-content/70 hover:text-base-content px-2 mb-4"
    >
      <ArrowLeft size={16} />
      {text}
    </button>
  );
}

export default BackButton;

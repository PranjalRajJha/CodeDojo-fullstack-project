import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router';

function BackButton({ to = '/admin', text = 'Back' }) {

  const navigate = useNavigate();

  return (
    <button
      type="button"
      onClick={() => navigate(to)}
      className="btn btn-outline"
    >
      <ArrowLeft size={18} />
      {text}
    </button>
  );
}

export default BackButton;
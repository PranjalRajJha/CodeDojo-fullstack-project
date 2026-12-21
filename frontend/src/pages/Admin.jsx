import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Video, ArrowRight } from 'lucide-react';
import { NavLink } from 'react-router';
import axiosClient from '../utils/axiosClient';

const adminOptions = [
  {
    title: 'Create problem',
    description: 'Add a new problem with test cases, starter code and reference solutions.',
    icon: Plus,
    tint: 'bg-success/10 text-success',
    route: '/admin/create',
  },
  {
    title: 'Update problem',
    description: 'Edit the statement, test cases or code of an existing problem.',
    icon: Pencil,
    tint: 'bg-warning/10 text-warning',
    route: '/admin/update',
  },
  {
    title: 'Delete problem',
    description: 'Remove a problem from the platform permanently.',
    icon: Trash2,
    tint: 'bg-error/10 text-error',
    route: '/admin/delete',
  },
  {
    title: 'Video solutions',
    description: 'Attach a YouTube link or upload a recording for each problem.',
    icon: Video,
    tint: 'bg-secondary/10 text-secondary',
    route: '/admin/video',
  },
];

function Admin() {
  const [problems, setProblems] = useState(null);

  useEffect(() => {
    axiosClient
      .get('/problem/problem', { params: { page: 1, limit: 100 } })
      .then(({ data }) => setProblems(data.problems))
      .catch(() => setProblems([]));
  }, []);

  const count = (level) => problems?.filter((p) => p.difficulty === level).length ?? '–';
  const stats = [
    ['Total problems', problems?.length ?? '–', 'text-base-content'],
    ['Easy', count('easy'), 'text-easy'],
    ['Medium', count('medium'), 'text-medium'],
    ['Hard', count('hard'), 'text-hard'],
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Admin panel</h1>
        <p className="text-sm text-base-content/60 mt-1">Manage problems and their video solutions.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map(([label, value, tone]) => (
          <div key={label} className="rounded-box border border-base-300 bg-base-100 px-5 py-4">
            <div className="text-xs text-base-content/50">{label}</div>
            <div className={`mt-1 text-3xl font-semibold tabular-nums ${tone}`}>{value}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {adminOptions.map(({ title, description, icon: Icon, tint, route }) => (
          <NavLink
            key={route}
            to={route}
            className="group flex flex-col min-h-52 rounded-box border border-base-300 bg-base-100 p-6 hover:border-base-content/20"
          >
            <span className={`grid h-12 w-12 place-items-center rounded-xl ${tint}`}>
              <Icon size={24} />
            </span>
            <span className="mt-5 block text-lg font-semibold">{title}</span>
            <span className="mt-1.5 block text-sm text-base-content/60">{description}</span>
            <span className="mt-auto pt-5 flex items-center gap-1.5 text-sm font-medium text-base-content/50 group-hover:text-base-content">
              Open <ArrowRight size={15} />
            </span>
          </NavLink>
        ))}
      </div>
    </div>
  );
}

export default Admin;

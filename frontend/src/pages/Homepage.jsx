import { useEffect, useState } from 'react';
import { NavLink } from 'react-router';
import { useSelector } from 'react-redux';
import { CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import axiosClient from '../utils/axiosClient';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { difficultyClass, capitalize } from '../utils/ui';

const PAGE_SIZE = 6;

const TAGS = [
  ['array', 'Array'],
  ['linked list', 'Linked List'],
  ['stack', 'Stack'],
  ['queue', 'Queue'],
  ['graph', 'Graph'],
  ['dp', 'DP'],
  ['greedy', 'Greedy'],
  ['sorting', 'Sorting'],
  ['others', 'Others'],
];

function Homepage() {
  const { user } = useSelector((state) => state.auth);
  const [problems, setProblems] = useState([]);
  const [solvedProblems, setSolvedProblems] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalMatching, setTotalMatching] = useState(0);
  const [bankTotal, setBankTotal] = useState(0);
  const [listLoading, setListLoading] = useState(true);
  const [filters, setFilters] = useState({
    difficulty: 'all',
    tag: 'all',
    status: 'all'
  });

  // Size of the whole problem bank (unfiltered), for the progress card
  useEffect(() => {
    axiosClient
      .get('/problem/problem', { params: { page: 1, limit: 1 } })
      .then(({ data }) => setBankTotal(data.totalProblems))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const fetchProblems = async () => {
      setListLoading(true);
      try {
        // filters are applied by the server across ALL problems, then paginated
        const params = { page: currentPage, limit: PAGE_SIZE };
        if (filters.difficulty !== 'all') params.difficulty = filters.difficulty;
        if (filters.tag !== 'all') params.tag = filters.tag;
        if (filters.status !== 'all') params.status = filters.status;

        const { data } = await axiosClient.get('/problem/problem', { params });
        setProblems(data.problems);
        setTotalPages(Math.max(data.totalPages, 1));
        setTotalMatching(data.totalProblems);
      } catch (error) {
        console.error('Error fetching problems:', error);
      } finally {
        setListLoading(false);
      }
    };

    const fetchSolvedProblems = async () => {
      try {
        const { data } = await axiosClient.get('/problem/solvedProblems');
        setSolvedProblems(data);
      } catch (error) {
        console.error('Error fetching solved problems:', error);
      }
    };

    fetchProblems();
    if (user) fetchSolvedProblems();
  }, [user, currentPage, filters]);

  // changing a filter starts again from page 1
  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const filtersActive = Object.values(filters).some((v) => v !== 'all');
  const isSolved = (id) => solvedProblems.some((sp) => sp._id === id);
  const solvedBy = (level) => solvedProblems.filter((p) => p.difficulty === level).length;
  const solvedPct = bankTotal ? Math.round((solvedProblems.length / bankTotal) * 100) : 0;

  return (
    <div className="min-h-screen bg-base-200 flex flex-col">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight">Problems</h1>
          <p className="text-sm text-base-content/60 mt-1">
            {user?.firstName ? `Welcome back, ${user.firstName}. ` : ''}Pick a problem and start coding.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_280px] items-start">
          {/* Problem list */}
          <section className="rounded-box border border-base-300 bg-base-100 overflow-hidden">
            {/* Filters */}
            <div className="flex flex-wrap items-center gap-2 p-3 border-b border-base-300">
              <select
                className="select select-sm w-auto"
                value={filters.status}
                onChange={(e) => updateFilter('status', e.target.value)}
              >
                <option value="all">All problems</option>
                <option value="solved">Solved</option>
              </select>

              <select
                className="select select-sm w-auto"
                value={filters.difficulty}
                onChange={(e) => updateFilter('difficulty', e.target.value)}
              >
                <option value="all">All difficulties</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>

              <select
                className="select select-sm w-auto"
                value={filters.tag}
                onChange={(e) => updateFilter('tag', e.target.value)}
              >
                <option value="all">All tags</option>
                {TAGS.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>

              {filtersActive && (
                <button
                  className="btn btn-ghost btn-sm text-base-content/60"
                  onClick={() => { setFilters({ difficulty: 'all', tag: 'all', status: 'all' }); setCurrentPage(1); }}
                >
                  Clear
                </button>
              )}

              <span className="ml-auto text-xs text-base-content/50">
                {totalMatching} {totalMatching === 1 ? 'problem' : 'problems'}
              </span>
            </div>

            {/* Table */}
            <table className="table [&_td]:py-3.5">
              <thead>
                <tr className="text-base-content/50 border-base-300">
                  <th className="w-14">Status</th>
                  <th>Title</th>
                  <th className="hidden sm:table-cell">Tags</th>
                  <th className="w-28">Difficulty</th>
                </tr>
              </thead>
              <tbody>
                {listLoading ? (
                  <tr>
                    <td colSpan={4} className="py-24 text-center">
                      <span className="loading loading-spinner loading-sm text-base-content/40" />
                    </td>
                  </tr>
                ) : problems.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-24 text-center text-base-content/50">
                      No problems match these filters.
                    </td>
                  </tr>
                ) : (
                  problems.map((problem, index) => (
                    <tr
                      key={problem._id}
                      className={`border-base-300 hover:bg-base-300/40 ${index % 2 ? 'bg-base-200/40' : ''}`}
                    >
                      <td>
                        {isSolved(problem._id) ? (
                          <CheckCircle2 size={18} className="text-success" aria-label="Solved" />
                        ) : (
                          <span className="block h-[18px]" />
                        )}
                      </td>
                      <td>
                        <NavLink
                          to={`/problem/${problem._id}`}
                          className="font-medium hover:text-primary"
                        >
                          <span className="text-base-content/40 mr-2 tabular-nums">
                            {(currentPage - 1) * PAGE_SIZE + index + 1}.
                          </span>
                          {problem.title}
                        </NavLink>
                      </td>
                      <td className="hidden sm:table-cell">
                        <div className="flex flex-wrap gap-1">
                          {problem.tags.map((tag) => (
                            <span key={tag} className="rounded-full bg-base-300/70 px-2 py-0.5 text-xs text-base-content/70">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className={`text-sm font-medium ${difficultyClass(problem.difficulty)}`}>
                        {capitalize(problem.difficulty)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between p-3 border-t border-base-300">
                <span className="text-xs text-base-content/50">
                  Page {currentPage} of {totalPages}
                </span>
                <div className="join">
                  <button
                    className="join-item btn btn-sm btn-ghost"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((prev) => prev - 1)}
                    aria-label="Previous page"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNumber) => (
                    <button
                      key={pageNumber}
                      className={`join-item btn btn-sm ${currentPage === pageNumber ? 'btn-primary' : 'btn-ghost'}`}
                      onClick={() => setCurrentPage(pageNumber)}
                    >
                      {pageNumber}
                    </button>
                  ))}
                  <button
                    className="join-item btn btn-sm btn-ghost"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((prev) => prev + 1)}
                    aria-label="Next page"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Progress */}
          <aside className="rounded-box border border-base-300 bg-base-100 p-5">
            <h2 className="text-sm font-medium text-base-content/70">Your progress</h2>

            <div className="mt-4 flex items-center gap-4">
              <div className="relative h-[4.5rem] w-[4.5rem] shrink-0">
                <div className="absolute inset-0 rounded-full border-[6px] border-base-300" />
                <div
                  className={`radial-progress absolute inset-0 text-primary text-sm font-semibold ${solvedPct === 0 ? 'after:hidden' : ''}`}
                  style={{ '--value': solvedPct, '--size': '4.5rem', '--thickness': '6px' }}
                  role="progressbar"
                  aria-valuenow={solvedPct}
                >
                  <span className="text-base-content">{solvedPct}%</span>
                </div>
              </div>
              <div>
                <div className="text-2xl font-semibold tabular-nums">
                  {solvedProblems.length}
                  <span className="text-base text-base-content/40"> / {bankTotal}</span>
                </div>
                <div className="text-xs text-base-content/50">problems solved</div>
              </div>
            </div>

            <div className="mt-5 space-y-2">
              {['easy', 'medium', 'hard'].map((level) => (
                <div key={level} className="flex items-center justify-between rounded-md bg-base-200 px-3 py-2 text-sm">
                  <span className={`font-medium ${difficultyClass(level)}`}>{capitalize(level)}</span>
                  <span className="tabular-nums text-base-content/70">{solvedBy(level)}</span>
                </div>
              ))}
            </div>

            <div className="mt-6 border-t border-base-300 pt-5">
              <h2 className="text-sm font-medium text-base-content/70">Solved problems</h2>
              {solvedProblems.length === 0 ? (
                <p className="mt-3 text-sm text-base-content/40">Nothing solved yet. Your first accepted submission shows up here.</p>
              ) : (
                <ul className="mt-3 space-y-1">
                  {solvedProblems.slice(-6).reverse().map((p) => (
                    <li key={p._id}>
                      <NavLink
                        to={`/problem/${p._id}`}
                        className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-base-300/50"
                      >
                        <CheckCircle2 size={14} className="text-success shrink-0" />
                        <span className="truncate">{p.title}</span>
                        <span className={`ml-auto text-xs ${difficultyClass(p.difficulty)}`}>{capitalize(p.difficulty)}</span>
                      </NavLink>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </aside>
        </div>
      </main>
      <Footer className="mt-auto" />
    </div>
  );
}

export default Homepage;

import { useEffect, useState } from 'react';
import axiosClient from '../utils/axiosClient'
import { NavLink } from 'react-router';
import BackButton from '../components/BackButton';
import { difficultyClass, capitalize } from '../utils/ui';


const AdminVideo = () => {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);



  const fetchProblems = async () => {
    try {
      setLoading(true);
      const { data } = await axiosClient.get('/problem/problem?page=1&limit=100');
      setProblems(data.problems);
    } catch (err) {
      setError('Failed to fetch problems');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
    useEffect(() => {
    fetchProblems();
  }, []);


  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete video solution of  this problem?')) return;
    
    try {
      await axiosClient.delete(`/video/delete/${id}`);
      // the problem stays in the list; only its video is removed
      alert('Video solution deleted');
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || 'Failed to delete video');
    }
  };


  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-error shadow-lg my-4">
        <div>
          <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current flex-shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>{typeof error === 'string' ? error : error.response?.data?.error || 'Something went wrong'}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Video solutions</h1>
      </div>
      <BackButton to="/admin" text="Back to Admin" />

      <div className="overflow-x-auto rounded-box border border-base-300 bg-base-100">
        <table className="table w-full">
          <thead>
            <tr>
              <th className="w-1/12">#</th>
              <th className="w-4/12">Title</th>
              <th className="w-2/12">Difficulty</th>
              <th className="w-3/12">Tags</th>
              <th className="w-2/12">Actions</th>
            </tr>
          </thead>
          <tbody>
{problems.map((problem, index) => {

  return (
    <tr key={problem._id}>
      <th>{index + 1}</th>
      <td>{problem.title}</td>
      <td>
        <span className={`text-sm font-medium ${difficultyClass(problem.difficulty)}`}>
          {capitalize(problem.difficulty)}
        </span>
      </td>

      <td>
        <span className="rounded-full bg-base-300/70 px-2 py-0.5 text-xs text-base-content/70">
          {problem.tags.join(', ')}
        </span>
      </td>

      <td>
        <div className="flex space-x-2">
          <NavLink
            to={`/admin/upload/${problem._id}`}
            className="btn btn-xs btn-ghost text-primary hover:bg-primary/10"
          >
            Upload
          </NavLink>
          <button
            onClick={() => handleDelete(problem._id)}
            className="btn btn-xs btn-ghost text-error hover:bg-error/10"
          >
            Delete
          </button>
        </div>
      </td>
    </tr>
  );
})}
            
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminVideo;
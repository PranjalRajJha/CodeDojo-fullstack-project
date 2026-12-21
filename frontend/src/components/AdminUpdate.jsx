import { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { NavLink, useNavigate, useParams } from 'react-router';
import { Edit, ArrowLeft } from 'lucide-react';
import axiosClient from '../utils/axiosClient';
import { difficultyClass, capitalize } from '../utils/ui';

const problemSchema = z.object({
  title: z.string().min(1, 'Title is required'),

  description: z.string().min(1, 'Description is required'),

  difficulty: z.enum(['easy', 'medium', 'hard']),

  tags: z.enum([
    'array',
    'linkedList',
    'graph',
    'dp',
    'greedy',
    'sorting'
  ]),

  constraints: z.string().optional(),

  visibleTestCases: z.array(
    z.object({
      input: z.string().min(1, 'Input is required'),
      output: z.string().min(1, 'Output is required'),
      explanation: z.string().min(1, 'Explanation is required')
    })
  ).min(1),

  hiddenTestCases: z.array(
    z.object({
      input: z.string().min(1, 'Input is required'),
      output: z.string().min(1, 'Output is required')
    })
  ).min(1),

  starterCode: z.array(
    z.object({
      language: z.string(),
      initialCode: z.string().min(1)
    })
  ).length(3),

  referenceSolution: z.array(
    z.object({
      language: z.string(),
      completeCode: z.string().min(1)
    })
  ).length(3)
});

function AdminUpdate() {

  const navigate = useNavigate();
  const { id } = useParams();

  const [problems, setProblems] = useState([]);

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(problemSchema),

    defaultValues: {
      title: '',
      description: '',
      difficulty: 'easy',
      tags: 'array',
      constraints: '',

      visibleTestCases: [],

      hiddenTestCases: [],

      starterCode: [
        {
          language: 'cpp',
          initialCode: ''
        },
        {
          language: 'java',
          initialCode: ''
        },
        {
          language: 'javascript',
          initialCode: ''
        }
      ],

      referenceSolution: [
        {
          language: 'cpp',
          completeCode: ''
        },
        {
          language: 'java',
          completeCode: ''
        },
        {
          language: 'javascript',
          completeCode: ''
        }
      ]
    }
  });

  const {
    fields: visibleFields,
    append: appendVisible,
    remove: removeVisible
  } = useFieldArray({
    control,
    name: 'visibleTestCases'
  });

  const {
    fields: hiddenFields,
    append: appendHidden,
    remove: removeHidden
  } = useFieldArray({
    control,
    name: 'hiddenTestCases'
  });


  /*
  =====================================================
  MODE 1
  /admin/update

  Show all problems
  =====================================================
  */

  useEffect(() => {

    if (id) return;

    const fetchProblems = async () => {

      try {

        setLoading(true);
        setError('');

const { data } = await axiosClient.get(
    '/problem/problem?page=1&limit=100'
);

        console.log('UPDATE LIST:', data);

        setProblems(data.problems || []);

      } catch (err) {

        console.error(err);

        setError(
          err.response?.data ||
          'Failed to fetch problems'
        );

      } finally {

        setLoading(false);

      }
    };

    fetchProblems();

  }, [id]);


  /*
  =====================================================
  MODE 2
  /admin/update/:id

  Fetch selected problem
  =====================================================
  */

  useEffect(() => {

    if (!id) return;

    const fetchProblem = async () => {

      try {

        setLoading(true);
        setError('');

        const { data } = await axiosClient.get(
          `/problem/problemById/${id}`
        );

        console.log('PROBLEM TO UPDATE:', data);

        reset({
          title: data.title || '',
          description: data.description || '',
          difficulty: data.difficulty || 'easy',
          tags: data.tags || 'array',
          constraints: data.constraints || '',

          visibleTestCases:
            data.visibleTestCases || [],

          hiddenTestCases:
            data.hiddenTestCases || [],

          starterCode:
            data.starterCode || [],

          referenceSolution:
            data.referenceSolution || []
        });

      } catch (err) {

        console.error(err);

        setError(
          err.response?.data ||
          'Failed to fetch problem'
        );

      } finally {

        setLoading(false);

      }
    };

    fetchProblem();

  }, [id, reset]);


  /*
  =====================================================
  UPDATE
  =====================================================
  */

  const onSubmit = async (data) => {

    try {

      setUpdating(true);

      console.log('UPDATING:', data);

      await axiosClient.put(
        `/problem/update/${id}`,
        data
      );

      alert('Problem updated successfully!');

      navigate('/admin/update');

    } catch (err) {

      console.error(err);

      alert(
        err.response?.data ||
        err.message ||
        'Failed to update problem'
      );

    } finally {

      setUpdating(false);

    }
  };


  /*
  =====================================================
  LOADING
  =====================================================
  */

  if (loading) {

    return (
      <div className="min-h-screen flex justify-center items-center">

        <div className="flex flex-col items-center gap-4">

          <span className="loading loading-spinner loading-lg"></span>

          <p>
            Loading...
          </p>

        </div>

      </div>
    );
  }


  /*
  =====================================================
  ERROR
  =====================================================
  */

  if (error) {

    return (
      <div className="">

        <div className="alert alert-error">
          <span>{error}</span>
        </div>

        <button
          onClick={() => navigate('/admin')}
          className="btn btn-outline mt-4"
        >
          Back to Admin
        </button>

      </div>
    );
  }


  /*
  =====================================================
  IF NO ID
  SHOW PROBLEM SELECTION
  =====================================================
  */

  if (!id) {

    return (
      <div className="">

        <div className="">

          {/* Header */}

          <div className="flex justify-between items-center mb-8">

            <div>

              <h1 className="text-2xl font-semibold tracking-tight">
                Update Problem
              </h1>

              <p className="text-base-content/70">
                Select a problem to edit
              </p>

            </div>

            <button
              onClick={() => navigate('/admin')}
              className="btn btn-outline"
            >
              <ArrowLeft size={18} />
              Back
            </button>

          </div>


          {/* Problems */}

          <div className="card bg-base-100 border border-base-300">

            <div className="card-body p-0">

              <div className="overflow-x-auto rounded-box border border-base-300 bg-base-100">

                <table className="table table-zebra">

                  <thead>

                    <tr>
                      <th>#</th>
                      <th>Title</th>
                      <th>Difficulty</th>
                      <th>Tags</th>
                      <th>Action</th>
                    </tr>

                  </thead>

                  <tbody>

                    {problems.map((problem, index) => (

                      <tr key={problem._id}>

                        <th>
                          {index + 1}
                        </th>

                        <td className="font-semibold">
                          {problem.title}
                        </td>

                        <td>

                          <span className={`text-sm font-medium ${difficultyClass(problem.difficulty)}`}>
                            {capitalize(problem.difficulty)}
                          </span>

                        </td>

                        <td>

                          <span className="rounded-full bg-base-300/70 px-2 py-0.5 text-xs text-base-content/70">
                            {Array.isArray(problem.tags)
                              ? problem.tags.join(', ')
                              : problem.tags}
                          </span>

                        </td>

                        <td>

                          <NavLink
                            to={`/admin/update/${problem._id}`}
                            className="btn btn-xs btn-ghost text-warning hover:bg-warning/10"
                          >

                            <Edit size={16} />

                            Update

                          </NavLink>

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            </div>

          </div>

        </div>

      </div>
    );
  }


  /*
  =====================================================
  IF ID EXISTS
  SHOW EDIT FORM
  =====================================================
  */

  return (

    <div className="">

      {/* Header */}

      <div className="flex justify-between items-center mb-6">

        <div>

          <h1 className="text-2xl font-semibold tracking-tight">
            Update Problem
          </h1>

          <p className="text-base-content/70">
            Edit the selected problem
          </p>

        </div>

        <button
          type="button"
          onClick={() => navigate('/admin/update')}
          className="btn btn-outline"
        >
          <ArrowLeft size={18} />
          Back
        </button>

      </div>


      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-6"
      >

        {/* BASIC INFORMATION */}

        <div className="card bg-base-100 border border-base-300">

          <div className="card-body">

            <h2 className="text-xl font-semibold mb-4">
              Basic Information
            </h2>

            <div className="space-y-4">

              <input
                {...register('title')}
                className="input input-bordered w-full"
                placeholder="Problem Title"
              />

              <textarea
                {...register('description')}
                className="textarea textarea-bordered w-full h-32"
                placeholder="Problem Description"
              />

              <div className="grid md:grid-cols-2 gap-4">

                <select
                  {...register('difficulty')}
                  className="select select-bordered"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>

                <select
                  {...register('tags')}
                  className="select select-bordered"
                >
                  <option value="array">Array</option>
                  <option value="linkedList">Linked List</option>
                  <option value="graph">Graph</option>
                  <option value="dp">DP</option>
                  <option value="greedy">Greedy</option>
                  <option value="sorting">Sorting</option>
                </select>

              </div>

              <textarea
                {...register('constraints')}
                className="textarea textarea-bordered w-full"
                placeholder="Constraints"
              />

            </div>

          </div>

        </div>


        {/* TEST CASES */}

        <div className="card bg-base-100 border border-base-300">

          <div className="card-body">

            <h2 className="text-xl font-semibold mb-4">
              Test Cases
            </h2>


            {/* Visible */}

            <div className="mb-8">

              <div className="flex justify-between mb-4">

                <h3 className="font-semibold">
                  Visible Test Cases
                </h3>

                <button
                  type="button"
                  onClick={() =>
                    appendVisible({
                      input: '',
                      output: '',
                      explanation: ''
                    })
                  }
                  className="btn btn-sm btn-primary"
                >
                  + Add
                </button>

              </div>


              {visibleFields.map((field, index) => (

                <div
                  key={field.id}
                  className="border p-4 rounded-lg mb-4 space-y-3"
                >

                  <div className="flex justify-between">

                    <b>
                      Test Case {index + 1}
                    </b>

                    <button
                      type="button"
                      onClick={() =>
                        removeVisible(index)
                      }
                      className="btn btn-xs btn-error"
                    >
                      Remove
                    </button>

                  </div>

                  <input
                    {...register(
                      `visibleTestCases.${index}.input`
                    )}
                    placeholder="Input"
                    className="input input-bordered w-full"
                  />

                  <input
                    {...register(
                      `visibleTestCases.${index}.output`
                    )}
                    placeholder="Output"
                    className="input input-bordered w-full"
                  />

                  <textarea
                    {...register(
                      `visibleTestCases.${index}.explanation`
                    )}
                    placeholder="Explanation"
                    className="textarea textarea-bordered w-full"
                  />

                </div>

              ))}

            </div>


            {/* Hidden */}

            <div>

              <div className="flex justify-between mb-4">

                <h3 className="font-semibold">
                  Hidden Test Cases
                </h3>

                <button
                  type="button"
                  onClick={() =>
                    appendHidden({
                      input: '',
                      output: ''
                    })
                  }
                  className="btn btn-sm btn-primary"
                >
                  + Add
                </button>

              </div>


              {hiddenFields.map((field, index) => (

                <div
                  key={field.id}
                  className="border p-4 rounded-lg mb-4 space-y-3"
                >

                  <div className="flex justify-between">

                    <b>
                      Hidden Case {index + 1}
                    </b>

                    <button
                      type="button"
                      onClick={() =>
                        removeHidden(index)
                      }
                      className="btn btn-xs btn-error"
                    >
                      Remove
                    </button>

                  </div>

                  <input
                    {...register(
                      `hiddenTestCases.${index}.input`
                    )}
                    placeholder="Input"
                    className="input input-bordered w-full"
                  />

                  <input
                    {...register(
                      `hiddenTestCases.${index}.output`
                    )}
                    placeholder="Output"
                    className="input input-bordered w-full"
                  />

                </div>

              ))}

            </div>

          </div>

        </div>


        {/* CODE */}

        <div className="card bg-base-100 border border-base-300">

          <div className="card-body">

            <h2 className="text-xl font-semibold mb-6">
              Code
            </h2>

            {[0, 1, 2].map((index) => {

              const language =
                index === 0
                  ? 'C++'
                  : index === 1
                    ? 'Java'
                    : 'JavaScript';

              return (

                <div
                  key={index}
                  className="border p-5 rounded-lg mb-6"
                >

                  <h3 className="font-semibold text-lg mb-4">
                    {language}
                  </h3>

                  <label className="label">
                    Starter Code
                  </label>

                  <textarea
                    {...register(
                      `starterCode.${index}.initialCode`
                    )}
                    className="textarea textarea-bordered w-full font-mono"
                    rows={12}
                  />

                  <label className="label mt-4">
                    Reference Solution
                  </label>

                  <textarea
                    {...register(
                      `referenceSolution.${index}.completeCode`
                    )}
                    className="textarea textarea-bordered w-full font-mono"
                    rows={15}
                  />

                </div>

              );

            })}

          </div>

        </div>


        {/* SUBMIT */}

        <button
          type="submit"
          disabled={updating}
          className="btn btn-primary w-full"
        >

          {updating ? (
            <>
              <span className="loading loading-spinner"></span>
              Updating...
            </>
          ) : (
            'Update Problem'
          )}

        </button>

      </form>

    </div>

  );
}

export default AdminUpdate;
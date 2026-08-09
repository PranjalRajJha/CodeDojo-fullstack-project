import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router';
import { useSelector , useDispatch } from 'react-redux';
import { useEffect } from 'react';
import { loginUser } from '../authSlice';


const signupSchema = z.object({
  emailId: z.string().email("Invalid Email"),
  password: z.string().min(8, "Password is to weak")
});

function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated , loading , error } = useSelector((state)=>state.auth);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(signupSchema) });

useEffect(() => {
    if (isAuthenticated) {
        navigate("/");
    }
}, [isAuthenticated, navigate]);

const onSubmit = (data) => {
    dispatch(loginUser(data));
};

return (
  <div className="min-h-screen flex items-center justify-center">
    <div className="card w-96 bg-base-100 shadow-xl">
      <div className="card-body">

        <h2 className="text-2xl font-bold text-center">
          Leetcode
        </h2>

        <form onSubmit={handleSubmit(onSubmit)}>

          <div className="form-control mt-4">
            <label className="label mb-1">
              <span className="label-text">Email</span>
            </label>

            <input
              type="email"
              placeholder="john@example.com"
              className={`input input-bordered ${
                errors.emailId ? "input-error" : ""
              }`}
              {...register("emailId")}
            />

            {errors.emailId && (
              <span className="text-error">
                {errors.emailId.message}
              </span>
            )}
          </div>

          <div className="form-control mt-4">
            <label className="label mb-1">
              <span className="label-text">Password</span>
            </label>

            <input
              type="password"
              placeholder="••••••••"
              className={`input input-bordered ${
                errors.password ? "input-error" : ""
              }`}
              {...register("password")}
            />

            {errors.password && (
              <span className="text-error">
                {errors.password.message}
              </span>
            )}
          </div>

          <div className="form-control mt-6 flex justify-center">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </div>

          {error && (
            <p className="text-error text-center mt-3">
              {error}
            </p>
          )}

        </form>
      </div>
    </div>
  </div>
);
}

export default Login;

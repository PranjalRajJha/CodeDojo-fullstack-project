import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, NavLink } from 'react-router';
import { registerUser } from '../authSlice';
import AuthLayout from '../components/AuthLayout';

const signupSchema = z.object({
  firstName: z.string().min(3, "Minimum character should be 3").max(20, "Maximum character should be 20"),
  emailId: z.string().email("Invalid Email"),
  // same rules as backend/src/utils/validate.js
  password: z.string()
    .min(8, "Use at least 8 characters")
    .regex(/[a-z]/, "Add a lowercase letter")
    .regex(/[A-Z]/, "Add an uppercase letter")
    .regex(/[0-9]/, "Add a number")
    .regex(/[-#!$@£%^&*()_+|~=`{}[\]:";'<>?,./\\ ]/, "Add a symbol, like @ or #")
});

function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading, error } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(signupSchema) });

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  const onSubmit = (data) => {
    setSubmitted(true);
    dispatch(registerUser(data));
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start solving problems in under a minute."
      footer={<>Already have an account?{' '}<NavLink to="/login" className="text-primary hover:underline">Log in</NavLink></>}
    >
          {submitted && !loading && error && (
            <div role="alert" className="mb-4 rounded-md border border-error/30 bg-error/10 px-3 py-2 text-sm text-error">
              {String(error).replace(/^error (occured|is):\s*/i, '')}
            </div>
          )}
          <form onSubmit={handleSubmit(onSubmit)}>
            {/* First Name Field */}
            <div>
              <label className="block mb-1.5">
                <span className="text-sm font-medium text-base-content/80">First Name</span>
              </label>
              <input
                type="text"
                placeholder="John"
                className={`input w-full ${errors.firstName ? 'input-error' : ''}`} 
                {...register('firstName')}
              />
              {errors.firstName && (
                <span className="block text-error text-xs mt-1.5">{errors.firstName.message}</span>
              )}
            </div>

            {/* Email Field */}
            <div className="mt-4">
              <label className="block mb-1.5">
                <span className="text-sm font-medium text-base-content/80">Email</span>
              </label>
              <input
                type="email"
                placeholder="john@example.com"
                className={`input w-full ${errors.emailId ? 'input-error' : ''}`}
                {...register('emailId')}
              />
              {errors.emailId && (
                <span className="block text-error text-xs mt-1.5">{errors.emailId.message}</span>
              )}
            </div>

            {/* Password Field with Toggle */}
            <div className="mt-4">
              <label className="block mb-1.5">
                <span className="text-sm font-medium text-base-content/80">Password</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className={`input w-full pr-10 ${errors.password ? 'input-error' : ''}`}
                  {...register('password')}
                />
                <button
                  type="button"
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-base-content/40 hover:text-base-content/80"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
              {errors.password ? (
                <span className="block text-error text-xs mt-1.5">{errors.password.message}</span>
              ) : (
                <span className="block text-base-content/50 text-xs mt-1.5">
                  At least 8 characters, with uppercase, lowercase, a number and a symbol.
                </span>
              )}
            </div>

            {/* Submit Button */}
            <div className="mt-6">
              <button
                type="submit"
                className="btn btn-primary w-full"
                disabled={loading}
              >
                {loading ? 'Creating account…' : 'Create account'}
              </button>
            </div>
          </form>
    </AuthLayout>
  );
}

export default Signup;
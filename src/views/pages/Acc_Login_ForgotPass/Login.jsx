import React, { useState } from 'react';
import { useStateContext } from '../../../context/ContextProvider';
import SpinnerButton from '../../components/SpinnerButton';
import { FaEye, FaEyeSlash, FaUser, FaLock } from 'react-icons/fa';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const { login } = useStateContext();

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrors({});
    
    if (loading) return;

    // Basic validation
    if (!email || !password) {
      setErrors({
        general: 'Please fill in all fields',
      });
      return;
    }

    setLoading(true);
    try {
      const result = login({ email, password });
      if (result && typeof result.then === 'function') {
        await result;
      }
    } catch (err) {
      console.error('Login failed:', err);
      setErrors({
        general: 'Login failed. Please check your credentials.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleLogin} className="space-y-6">
      {/* Header */}
      <div className="space-y-2 mb-8">
        <h2 className="text-2xl lg:text-3xl font-bold text-gray-900">
          Welcome Back
        </h2>
        <p className="text-gray-600 text-sm lg:text-base">
          Sign in to your account to continue
        </p>
      </div>

      {/* Error Message */}
      {errors.general && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm flex items-start gap-2">
          <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          <span>{errors.general}</span>
        </div>
      )}

      {/* Username/Email Field */}
      <div className="space-y-2">
        <label htmlFor="email" className="block text-sm font-semibold text-gray-800">
          Username or Email
        </label>
        <div className="relative">
          <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="text"
            placeholder="Enter your username or email"
            required
            className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-500 transition-all duration-200
              focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent
              hover:border-gray-400"
          />
        </div>
      </div>

      {/* Password Field */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label htmlFor="password" className="block text-sm font-semibold text-gray-800">
            Password
          </label>
          <a
            href="/forgot-password"
            className="text-sm text-red-600 hover:text-red-700 font-medium transition-colors"
          >
            Forgot?
          </a>
        </div>
        <div className="relative">
          <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type={passwordVisible ? 'text' : 'password'}
            placeholder="Enter your password"
            required
            className="w-full pl-11 pr-12 py-3 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-500 transition-all duration-200
              focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent
              hover:border-gray-400"
          />
          <button
            type="button"
            onClick={() => setPasswordVisible((v) => !v)}
            aria-label={passwordVisible ? 'Hide password' : 'Show password'}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
          >
            {passwordVisible ? (
              <FaEyeSlash className="text-sm" />
            ) : (
              <FaEye className="text-sm" />
            )}
          </button>
        </div>
      </div>

      {/* Remember Me Checkbox */}
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="remember"
          className="w-4 h-4 rounded border-gray-300 text-red-600 focus:ring-red-600 cursor-pointer"
        />
        <label htmlFor="remember" className="text-sm text-gray-700 cursor-pointer">
          Remember me
        </label>
      </div>

      {/* Login Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-semibold py-3 rounded-lg transition-all duration-200 flex items-center justify-center gap-2
          disabled:opacity-70 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
      >
        {loading ? (
          <>
            <SpinnerButton />
            <span>Signing in...</span>
          </>
        ) : (
          <span>Sign In</span>
        )}
      </button>

      {/* Divider */}
      <div className="relative py-4">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-300"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-white text-gray-500">or</span>
        </div>
      </div>

      {/* Additional Help Text */}
      <p className="text-center text-sm text-gray-600">
        Don't have an account?{' '}
        <a
          href="/contact-admin"
          className="text-red-600 hover:text-red-700 font-semibold transition-colors"
        >
          Contact admin
        </a>
      </p>
    </form>
  );
};

export default Login;

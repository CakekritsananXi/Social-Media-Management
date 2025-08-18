import React, { useState } from 'react';
import { Eye, EyeOff, Mail, Lock, AlertCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { oauthProviders } from '../../services/authService';

interface LoginFormProps {
  onForgotPassword?: () => void;
  onRegister?: () => void;
}

const LoginForm: React.FC<LoginFormProps> = ({ onForgotPassword, onRegister }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { login, loginWithOAuth, loading } = useAuth();

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    try {
      await login(formData);
      // Redirect will be handled by the auth context
    } catch (error) {
      setErrors({ submit: 'Invalid email or password' });
    }
  };

  const handleOAuthLogin = async (provider: typeof oauthProviders[0]['id']) => {
    try {
      await loginWithOAuth(provider);
    } catch (error) {
      setErrors({ oauth: `Failed to login with ${provider}` });
    }
  };

  const getProviderIcon = (providerId: string) => {
    const icons = {
      google: '🟢', // Google logo
      microsoft: '🔷', // Microsoft logo
      linkedin: '🔗', // LinkedIn logo
      facebook: '📘' // Facebook logo
    };
    return icons[providerId as keyof typeof icons] || '🔐';
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-2xl shadow-soft border border-neutral-100 p-8">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-neutral-900 mb-2">Welcome Back</h1>
        <p className="text-neutral-600">Sign in to your account</p>
      </div>

      {/* OAuth Providers */}
      <div className="space-y-3 mb-6">
        {oauthProviders.map((provider) => (
          <button
            key={provider.id}
            onClick={() => handleOAuthLogin(provider.id)}
            disabled={loading}
            className="w-full flex items-center justify-center space-x-3 py-3 px-4 border border-neutral-300 rounded-xl hover:bg-neutral-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="text-lg">{getProviderIcon(provider.id)}</span>
            <span className="font-medium text-neutral-700">Continue with {provider.name}</span>
          </button>
        ))}
      </div>

      <div className="relative mb-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-neutral-200"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-4 bg-white text-neutral-500">Or continue with email</span>
        </div>
      </div>

      {/* Email/Password Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email Field */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-neutral-700 mb-2">
            Email Address
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-400" />
            <input
              type="email"
              id="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-sage/20 focus:border-sage transition-colors ${
                errors.email ? 'border-red-300' : 'border-neutral-300'
              }`}
              placeholder="Enter your email"
              disabled={loading}
            />
          </div>
          {errors.email && (
            <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
              <AlertCircle className="w-4 h-4" />
              <span>{errors.email}</span>
            </p>
          )}
        </div>

        {/* Password Field */}
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-neutral-700 mb-2">
            Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-400" />
            <input
              type={showPassword ? 'text' : 'password'}
              id="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className={`w-full pl-10 pr-12 py-3 border rounded-xl focus:ring-2 focus:ring-sage/20 focus:border-sage transition-colors ${
                errors.password ? 'border-red-300' : 'border-neutral-300'
              }`}
              placeholder="Enter your password"
              disabled={loading}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
              <AlertCircle className="w-4 h-4" />
              <span>{errors.password}</span>
            </p>
          )}
        </div>

        {/* Remember Me & Forgot Password */}
        <div className="flex items-center justify-between">
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.rememberMe}
              onChange={(e) => setFormData({ ...formData, rememberMe: e.target.checked })}
              className="w-4 h-4 text-sage border-neutral-300 rounded focus:ring-sage/20"
              disabled={loading}
            />
            <span className="text-sm text-neutral-600">Remember me</span>
          </label>
          
          {onForgotPassword && (
            <button
              type="button"
              onClick={onForgotPassword}
              className="text-sm text-sage hover:text-sage/80 transition-colors"
              disabled={loading}
            >
              Forgot password?
            </button>
          )}
        </div>

        {/* Submit Errors */}
        {(errors.submit || errors.oauth) && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700 flex items-center space-x-1">
              <AlertCircle className="w-4 h-4" />
              <span>{errors.submit || errors.oauth}</span>
            </p>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-sage hover:bg-sage/90 text-white py-3 px-4 rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <div className="flex items-center justify-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>Signing in...</span>
            </div>
          ) : (
            'Sign In'
          )}
        </button>
      </form>

      {/* Register Link */}
      {onRegister && (
        <p className="mt-6 text-center text-sm text-neutral-600">
          Don't have an account?{' '}
          <button
            onClick={onRegister}
            className="text-sage hover:text-sage/80 font-medium transition-colors"
            disabled={loading}
          >
            Create one now
          </button>
        </p>
      )}
    </div>
  );
};

export default LoginForm;

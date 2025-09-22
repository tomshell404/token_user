"use client";

import { useState } from 'react';
import { useNavigation } from './NavigationProvider';
import { useTheme } from './ThemeProvider';
import { notificationService } from '@/services/notificationService';
import { authService, RegisterData, LoginData } from '@/services/authService';
import Image from 'next/image';

export default function LoginModal() {
  const { isLoginOpen, setIsLoginOpen, setIsLoggedIn, setUser } = useNavigation();
  const { isDarkMode } = useTheme();
  const [isLogin, setIsLogin] = useState(true); // true for login, false for register
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    phone: '',
    country: '',
    acceptTerms: false
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Basic validation
      if (!formData.email || !formData.password) {
        await notificationService.sendSystemUpdate('Error', 'Please fill in all required fields');
        setIsLoading(false);
        return;
      }

      if (!isLogin) {
        if (formData.password !== formData.confirmPassword) {
          await notificationService.sendSystemUpdate('Error', 'Passwords do not match');
          setIsLoading(false);
          return;
        }
        if (!formData.fullName) {
          await notificationService.sendSystemUpdate('Error', 'Full name is required');
          setIsLoading(false);
          return;
        }
        if (!formData.acceptTerms) {
          await notificationService.sendSystemUpdate('Error', 'Please accept the terms and conditions');
          setIsLoading(false);
          return;
        }
      }

      let authResponse;

      if (isLogin) {
        // Login with real authentication
        const loginData: LoginData = {
          email: formData.email,
          password: formData.password
        };
        authResponse = await authService.login(loginData);
      } else {
        // Register with real authentication
        const registerData: RegisterData = {
          email: formData.email,
          password: formData.password,
          confirmPassword: formData.confirmPassword,
          full_name: formData.fullName,
          phone: formData.phone,
          country: formData.country
        };
        authResponse = await authService.register(registerData);
      }

      // Update UI state with real user data
      setUser({
        id: authResponse.user.id,
        email: authResponse.user.email,
        full_name: authResponse.user.full_name,
        balance: authResponse.user.balance
      });
      setIsLoggedIn(true);
      setIsLoginOpen(false);

      // Send welcome notification
      if (!isLogin) {
        await notificationService.sendSystemUpdate(
          'Welcome to Token Trade!',
          `Account created successfully. Welcome bonus of ${authResponse.user.balance} USDT has been credited to your account.`
        );
      } else {
        await notificationService.sendSystemUpdate(
          'Welcome Back!',
          `Successfully logged in. Your account balance is ${authResponse.user.balance} USDT.`
        );
      }

      // Reset form
      setFormData({
        email: '',
        password: '',
        confirmPassword: '',
        fullName: '',
        phone: '',
        country: '',
        acceptTerms: false
      });

    } catch (error: any) {
      await notificationService.sendSystemUpdate('Error', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const switchMode = () => {
    setIsLogin(!isLogin);
    setFormData({
      email: '',
      password: '',
      confirmPassword: '',
      fullName: '',
      phone: '',
      country: '',
      acceptTerms: false
    });
  };

  if (!isLoginOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto animate-fade-in">

        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center">
              <Image
                src="https://ext.same-assets.com/2253230233/2931599877.png"
                alt="Token Trade Logo"
                width={24}
                height={24}
                className="rounded-full"
              />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">
                {isLogin ? 'Welcome Back' : 'Join Token Trade'}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {isLogin ? 'Sign in to your account' : 'Create your trading account'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsLoginOpen(false)}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-2xl"
          >
            ×
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">

          {/* Register-specific fields */}
          {!isLogin && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => handleInputChange('fullName', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none transition-all"
                  placeholder="Enter your full name"
                  required={!isLogin}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none transition-all"
                  placeholder="+1 (555) 123-4567"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Country
                </label>
                <select
                  value={formData.country}
                  onChange={(e) => handleInputChange('country', e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none transition-all"
                >
                  <option value="">Select your country</option>
                  <option value="US">United States</option>
                  <option value="CA">Canada</option>
                  <option value="UK">United Kingdom</option>
                  <option value="DE">Germany</option>
                  <option value="FR">France</option>
                  <option value="JP">Japan</option>
                  <option value="AU">Australia</option>
                  <option value="SG">Singapore</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </>
          )}

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Email Address *
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none transition-all"
              placeholder="Enter your email"
              required
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Password *
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                className="w-full px-4 py-3 pr-12 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none transition-all"
                placeholder={isLogin ? "Enter your password" : "Create a strong password"}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          {/* Confirm Password for registration */}
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Confirm Password *
              </label>
              <input
                type={showPassword ? "text" : "password"}
                value={formData.confirmPassword}
                onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-yellow-400 focus:border-transparent outline-none transition-all"
                placeholder="Confirm your password"
                required={!isLogin}
              />
            </div>
          )}

          {/* Terms and Conditions for registration */}
          {!isLogin && (
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="acceptTerms"
                checked={formData.acceptTerms}
                onChange={(e) => handleInputChange('acceptTerms', e.target.checked)}
                className="mt-1 w-4 h-4 text-yellow-400 border-gray-300 dark:border-gray-600 rounded focus:ring-yellow-400"
                required={!isLogin}
              />
              <label htmlFor="acceptTerms" className="text-sm text-gray-600 dark:text-gray-400">
                I agree to the{' '}
                <a href="#" className="text-yellow-500 hover:text-yellow-600 font-medium">
                  Terms of Service
                </a>{' '}
                and{' '}
                <a href="#" className="text-yellow-500 hover:text-yellow-600 font-medium">
                  Privacy Policy
                </a>
              </label>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-yellow-400 hover:bg-yellow-500 text-black font-semibold py-3 px-6 rounded-lg transition-all disabled:opacity-50 hover-lift"
          >
            {isLoading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
                {isLogin ? 'Signing in...' : 'Creating account...'}
              </div>
            ) : (
              isLogin ? 'Sign In' : 'Create Account'
            )}
          </button>

          {/* Forgot Password (login only) */}
          {isLogin && (
            <div className="text-center">
              <a href="#" className="text-sm text-yellow-500 hover:text-yellow-600 font-medium">
                Forgot your password?
              </a>
            </div>
          )}

          {/* Switch between login/register */}
          <div className="text-center pt-4 border-t border-gray-200 dark:border-gray-700">
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              {isLogin ? "Don't have an account?" : "Already have an account?"}
              <button
                type="button"
                onClick={switchMode}
                className="ml-2 text-yellow-500 hover:text-yellow-600 font-medium"
              >
                {isLogin ? 'Sign up' : 'Sign in'}
              </button>
            </p>
          </div>

          {/* Demo Notice */}
        </form>
      </div>
    </div>
  );
}

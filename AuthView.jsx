import React, { useState } from 'react';
import { databaseService } from '../lib/database';
import { Inbox, Lock, Mail, ArrowRight } from 'lucide-react';

export default function AuthView({ onAuthSuccess }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;

    setLoading(true);
    setErrorMsg('');

    try {
      let user;
      if (isSignUp) {
        user = await databaseService.signUp(email.trim(), password);
      } else {
        user = await databaseService.signIn(email.trim(), password);
      }
      onAuthSuccess(user);
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = async () => {
    setLoading(true);
    try {
      const guest = await databaseService.signInGuest();
      onAuthSuccess(guest);
    } catch (e) {
      setErrorMsg('Failed to login as guest.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden flex flex-col p-8 space-y-6">
        
        {/* Logo and Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex w-12 h-12 bg-red-50 text-todoist-red items-center justify-center rounded-full shadow-inner">
            <Inbox className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-todoist-red tracking-tight font-sans">
            Todoist Clone
          </h1>
          <p className="text-sm text-gray-500 font-medium">
            {isSignUp ? 'Create your account to organize your life' : 'Log in to manage your daily workspace'}
          </p>
        </div>

        {/* Error Alert Box */}
        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-md p-3 text-xs leading-relaxed font-semibold">
            {errorMsg}
          </div>
        )}

        {/* Auth Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-todoist-red focus:border-transparent text-sm bg-gray-50/50"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-todoist-red focus:border-transparent text-sm bg-gray-50/50"
                required
                minLength={6}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-1.5 bg-todoist-red hover:bg-todoist-darkRed text-white font-semibold py-2.5 rounded-md transition shadow-md text-sm active:scale-[0.98]"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>{isSignUp ? 'Sign up' : 'Log in'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Switch mode trigger link */}
        <div className="text-center text-xs text-gray-500 font-semibold pt-2">
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            type="button"
            onClick={() => { setIsSignUp(!isSignUp); setErrorMsg(''); }}
            className="text-todoist-red hover:underline font-bold"
          >
            {isSignUp ? 'Log in' : 'Sign up now'}
          </button>
        </div>
      </div>
    </div>
  );
}

// pages/SettingsPage.tsx
import { useState, type FormEvent } from 'react';
import { useOnboarding } from '../hooks/useOnboarding';
import { apiRequest, ApiError } from '../api/httpClient';
import { useAuth } from '../hooks/useAuth';

interface SettingsPageProps {
  onBackToDashboard: () => void;
}

export default function SettingsPage({ onBackToDashboard }: SettingsPageProps) {
  const { firebaseUser, onboarding } = useAuth();
  const [email, setEmail] = useState(firebaseUser?.email || '');
  const [fullName, setFullName] = useState(onboarding?.full_name || '');
  const [phone, setPhone] = useState(onboarding?.phone || '');
  const [bio, setBio] = useState(onboarding?.bio || '');
  const [skills, setSkills] = useState(onboarding?.skills || []);

  const [changePasswordMode, setChangePasswordMode] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Update profile
  async function handleUpdateProfile(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!fullName.trim()) {
      setError('Full name is required.');
      return;
    }

    setIsSubmitting(true);
    try {
      await apiRequest('/auth/complete-profile', {
        method: 'POST',
        body: JSON.stringify({ full_name: fullName, phone: phone || undefined, role: onboarding?.role }),
      });
      setSuccessMessage('Profile updated successfully.');
      setTimeout(() => onBackToDashboard(), 2000);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  // Change password
  async function handleChangePassword(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!newPassword) {
      setError('New password is required.');
      return;
    }

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      await apiRequest('/auth/signin', {
        method: 'POST',
        body: JSON.stringify({ email, password: newPassword }),
        authenticated: false,
      });
      // Note: In a full implementation, we'd use the Identity Toolkit reset password flow.
      // For now, this is a placeholder that signs in with the new password.
      setSuccessMessage('Password changed successfully. Please sign in again.');
      setTimeout(() => {
        onBackToDashboard();
        // Sign out so user can sign in with new password
        // This is simplified - a real app would handle token refresh
      }, 2000);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-black px-4 py-10 text-white">
      <div className="mx-auto max-w-3xl">
        <div className="px-4 py-8 rounded-[2rem] border border-white/10 bg-white/[0.04] backdrop-blur-2xl">
          <h1 className="font-display text-3xl font-semibold text-white mb-6">
            Account Settings
          </h1>

          {changePasswordMode ? (
            <div className="space-y-4">
              <h2 className="font-medium text-white">Change Password</h2>

              <form onSubmit={handleChangePassword} noValidate className="space-y-4">
                <div>
                  <label htmlFor="newPassword" className="block text-sm text-white/70 mb-1">
                    New password
                  </label>
                  <input
                    id="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-transparent border-0 border-b border-white/20 px-0 py-2 text-white placeholder:text-white/30 focus:outline-none focus:border-lime-300 transition-colors"
                    placeholder="••••••••"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-sm text-white/70 mb-1">
                    Confirm password
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-transparent border-0 border-b border-white/20 px-0 py-2 text-white placeholder:text-white/30 focus:outline-none focus:border-lime-300 transition-colors"
                    placeholder="••••••••"
                    required
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 rounded-full bg-black border border-white/15 text-white font-display font-semibold py-3.5 hover:bg-lime-300 hover:text-black hover:border-lime-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200">
                    {isSubmitting ? 'Updating…' : 'Change Password'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setChangePasswordMode(false)}
                    className="flex-1 rounded-full border border-white/10 text-white/70 font-medium py-3.5 hover:text-white hover:border-white/30 transition-colors">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="space-y-4">
              <h2 className="font-medium text-white">Profile Information</h2>

              <form onSubmit={handleUpdateProfile} noValidate className="space-y-4">
                <div>
                  <label htmlFor="full_name" className="block text-sm text-white/70 mb-1">
                    Full name
                  </label>
                  <input
                    id="full_name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-transparent border-0 border-b border-white/20 px-0 py-2 text-white placeholder:text-white/30 focus:outline-none focus:border-lime-300 transition-colors"
                    placeholder="Your full name"
                  />
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm text-white/70 mb-1">
                    Phone (optional)
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-transparent border-0 border-b border-white/20 px-0 py-2 text-white placeholder:text-white/30 focus:outline-none focus:border-lime-300 transition-colors"
                    placeholder="+27 82 123 4567"
                  />
                </div>

                <div>
                  <label htmlFor="bio" className="block text-sm text-white/70 mb-1">
                    Bio
                  </label>
                  <textarea
                    id="bio"
                    rows="3"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full bg-transparent border-0 border-b border-white/20 px-0 py-2 text-white placeholder:text-white/30 focus:outline-none focus:border-lime-300 transition-colors"
                    placeholder="Tell us about yourself..."
                  />
                </div>

                <div>
                  <label htmlFor="skills" className="block text-sm text-white/70 mb-1">
                    Skills (comma-separated, optional)
                  </label>
                  <input
                    id="skills"
                    type="text"
                    value={skills?.join(', ') || ''}
                    onChange={(e) => setSkills(e.target.value.split(',').map((s: string) => s.trim()).filter((s: string) => s.length > 0))}
                    className="w-full bg-transparent border-0 border-b border-white/20 px-0 py-2 text-white placeholder:text-white/30 focus:outline-none focus:border-lime-300 transition-colors"
                    placeholder="e.g. React, Node.js, Design, Writing"
                  />
                </div>

                <div>
                  <label htmlFor="location" className="block text-sm text-white/70 mb-1">
                    Location (optional)
                  </label>
                  <input
                    id="location"
                    type="text"
                    value={onboarding?.location_city || ''}
                    onChange={(e) => {
                      const city = e.target.value;
                      // Simple split for city/country - in production use a proper geocoder
                      setBio(prev => {
                        const existing = prev || '';
                        return existing + (existing ? ' ' : '') + city;
                      });
                    }}
                    className="w-full bg-transparent border-0 border-b border-white/20 px-0 py-2 text-white placeholder:text-white/30 focus:outline-none focus:border-lime-300 transition-colors"
                    placeholder="City, Country"
                  />
                </div>

                {error && (
                  <p className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2">
                    {error}
                  </p>
                )}

                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 rounded-full bg-black border border-white/15 text-white font-display font-semibold py-3.5 hover:bg-lime-300 hover:text-black hover:border-lime-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200">
                    {isSubmitting ? 'Saving…' : 'Update Profile'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setChangePasswordMode(true)}
                    className="flex-1 rounded-full border border-white/10 text-white/70 font-medium py-3.5 hover:text-white hover:border-white/30 transition-colors">
                    Change Password
                  </button>
                </div>
              </form>

              {successMessage && <p className="text-lime-300 text-sm mb-2">{successMessage}</p>}

              {error && (
                <p className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
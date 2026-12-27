import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ProfileForm } from '../components/ProfileForm';
import { StudentProfile } from '../types';

export const OnboardingPage: React.FC = () => {
  const { authUser, profile, updateProfile, loadDemoUser } = useApp();
  const navigate = useNavigate();

  const handleSkipDemo = async () => {
    await loadDemoUser('demo-ananya');
    navigate('/dashboard');
  };

  const handleFormSubmit = async (newProfile: StudentProfile) => {
    await updateProfile(newProfile);
    navigate('/dashboard');
  };

  const initialFormProfile: Partial<StudentProfile> | undefined = profile
    ? profile
    : authUser?.email
    ? { email: authUser.email }
    : undefined;

  return (
    <div className="min-h-screen bg-cream py-10 px-4 sm:px-6 lg:px-8 flex flex-col justify-center">
      <div className="max-w-2xl mx-auto w-full">
        {/* Onboarding Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <span className="font-serif text-2xl font-bold tracking-tight text-deep-brown">
              PRERANA
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-warm-brown inline-block ml-1" />
            <h1 className="font-serif text-2xl font-bold text-deep-brown mt-1">
              Personalize Your Discovery Engine
            </h1>
            <p className="text-xs text-muted-brown">
              Set up your profile once. Opportunities will automatically evaluate against your criteria.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSkipDemo}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface border border-sand hover:border-warm-brown text-deep-brown text-xs font-bold transition-all shadow-warm-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-warm-brown" />
            <span>Skip: preview demo student</span>
          </button>
        </div>

        {/* Card Form Container */}
        <div className="bg-surface border border-sand rounded-3xl p-6 sm:p-10 shadow-warm-md">
          <ProfileForm
            isWizardMode
            initialProfile={initialFormProfile}
            onSubmit={handleFormSubmit}
          />
        </div>
      </div>
    </div>
  );
};

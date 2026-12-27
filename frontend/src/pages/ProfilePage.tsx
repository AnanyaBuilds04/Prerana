import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  User,
  GraduationCap,
  Sparkles,
  MapPin,
  Edit3,
  LogOut,
  Compass,
  CheckCircle,
  Briefcase,
  Award,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useProfile } from '../hooks/useProfile';
import { ProfileForm } from '../components/ProfileForm';
import { SkillChip, TypeChip } from '../components/Chips';
import { Modal } from '../components/FeedbackAndModals';
import { StudentProfile } from '../types';

export const ProfilePage: React.FC = () => {
  const { authUser, isDemo, profile, loadingProfile, updateProfile, loadDemoUser, signOutUser, exitDemoMode } = useApp();
  const navigate = useNavigate();
  const { completeness, completenessNudge } = useProfile();
  const [isEditing, setIsEditing] = useState(false);

  if (!loadingProfile && !profile) {
    return <Navigate to="/onboarding" replace />;
  }

  if (!profile) return null;

  const handleUpdate = async (updated: StudentProfile) => {
    await updateProfile(updated);
    setIsEditing(false);
  };

  const handleLogout = async () => {
    await signOutUser();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-cream pb-24 pt-6">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header Strip with Edit CTA and Account/Demo Badge */}
        <div className="bg-surface border border-sand rounded-3xl p-6 sm:p-8 shadow-warm-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-warm-brown text-white font-serif text-2xl font-bold flex items-center justify-center shadow-warm">
              {profile.name
                .split(' ')
                .map((n) => n[0])
                .join('')}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-deep-brown">
                  {profile.name}
                </h1>
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${
                  isDemo
                    ? 'bg-amber-status/10 text-amber-status-dark border-amber-status/30'
                    : 'bg-sage/15 text-sage border-sage/30'
                }`}>
                  {isDemo ? 'Demo Preview' : 'Verified Account'}
                </span>
              </div>
              <p className="text-xs text-muted-brown mt-0.5">
                {profile.degree} in {profile.branch} · Year {profile.year} · CGPA {profile.cgpa.toFixed(1)} / 10
              </p>
              {!isDemo && authUser?.email && (
                <p className="text-[11px] text-warm-brown font-medium mt-0.5">
                  Signed in as {authUser.email}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="px-5 py-2.5 rounded-xl bg-warm-brown text-white text-xs font-bold hover:bg-warm-brown-hover transition-colors shadow-warm-sm flex items-center gap-2"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Profile</span>
            </button>
            {isDemo ? (
              <button
                type="button"
                onClick={async () => {
                  await exitDemoMode();
                  navigate('/');
                }}
                className="px-4 py-2.5 rounded-xl bg-surface border border-sand text-xs font-bold text-deep-brown hover:border-warm-brown transition-colors"
              >
                Exit Demo
              </button>
            ) : (
              <button
                type="button"
                onClick={handleLogout}
                className="px-4 py-2.5 rounded-xl bg-surface border border-sand text-xs font-bold text-terracotta hover:bg-terracotta/10 transition-colors flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out</span>
              </button>
            )}
          </div>
        </div>

        {/* Demo Persona Switcher ONLY when in isolated Demo Preview */}
        {isDemo && (
          <div className="p-4 rounded-2xl bg-beige/40 border border-sand/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-warm-brown flex-shrink-0" />
              <span className="text-xs text-deep-brown font-semibold">
                Demo Persona Switcher (Preview Only):
              </span>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <button
                type="button"
                onClick={() => loadDemoUser('demo-ananya')}
                className={`px-3 py-1.5 rounded-lg border font-medium ${
                  profile.id === 'demo-ananya' || profile.name === 'Ananya Rao'
                    ? 'bg-warm-brown text-white border-warm-brown'
                    : 'bg-surface text-deep-brown border-sand hover:bg-beige/40'
                }`}
              >
                Ananya (AI/DS 2nd Yr · 7.6)
              </button>
              <button
                type="button"
                onClick={() => loadDemoUser('alternate-rohan')}
                className={`px-3 py-1.5 rounded-lg border font-medium ${
                  profile.id === 'alternate-rohan' || profile.name === 'Rohan Sharma'
                    ? 'bg-warm-brown text-white border-warm-brown'
                    : 'bg-surface text-deep-brown border-sand hover:bg-beige/40'
                }`}
              >
                Rohan (Mech 3rd Yr · 8.7)
              </button>
              <button
                type="button"
                onClick={() => loadDemoUser('alternate-priya')}
                className={`px-3 py-1.5 rounded-lg border font-medium ${
                  profile.id === 'alternate-priya' || profile.name === 'Priya Sundaram'
                    ? 'bg-warm-brown text-white border-warm-brown'
                    : 'bg-surface text-deep-brown border-sand hover:bg-beige/40'
                }`}
              >
                Priya (Finance 4th Yr · 8.2)
              </button>
            </div>
          </div>
        )}

        {/* Profile Details Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Section 1: Education */}
          <div className="bg-surface border border-sand rounded-2xl p-6 shadow-warm-sm">
            <div className="flex items-center gap-2 pb-3 mb-4 border-b border-sand">
              <GraduationCap className="w-4 h-4 text-warm-brown" />
              <h3 className="font-serif text-base font-bold text-deep-brown">
                Education & Academics
              </h3>
            </div>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-brown">Degree</span>
                <span className="font-bold text-deep-brown">{profile.degree}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-brown">Branch / Discipline</span>
                <span className="font-bold text-deep-brown">{profile.branch}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-brown">Academic Year</span>
                <span className="font-bold text-deep-brown">Year {profile.year}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-brown">Cumulative CGPA</span>
                <span className="font-bold text-deep-brown">{profile.cgpa.toFixed(1)} / 10</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-brown">Reminder Email</span>
                <span className="font-bold text-deep-brown">{profile.email || 'Not set'}</span>
              </div>
            </div>
          </div>

          {/* Section 2: Goals & Location */}
          <div className="bg-surface border border-sand rounded-2xl p-6 shadow-warm-sm">
            <div className="flex items-center gap-2 pb-3 mb-4 border-b border-sand">
              <MapPin className="w-4 h-4 text-warm-brown" />
              <h3 className="font-serif text-base font-bold text-deep-brown">
                Location & Career Direction
              </h3>
            </div>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-muted-brown">Current Location</span>
                <span className="font-bold text-deep-brown">{profile.location}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-brown">Remote Availability</span>
                <span className="font-bold text-sage">
                  {profile.openToRemote ? 'Open to Remote / Global' : 'Local Only'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-brown">Target Role</span>
                <span className="font-bold text-warm-brown">{profile.careerGoal}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-brown">Experience Level</span>
                <span className="font-bold text-deep-brown">{profile.experienceLevel}</span>
              </div>
            </div>
          </div>

          {/* Section 3: Technical Skills */}
          <div className="bg-surface border border-sand rounded-2xl p-6 shadow-warm-sm">
            <div className="flex items-center gap-2 pb-3 mb-4 border-b border-sand">
              <Sparkles className="w-4 h-4 text-warm-brown" />
              <h3 className="font-serif text-base font-bold text-deep-brown">
                Technical Skills ({profile.skills.length})
              </h3>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {profile.skills.map((skill) => (
                <SkillChip key={skill} skill={skill} matched={true} />
              ))}
            </div>
          </div>

          {/* Section 4: Domain Interests */}
          <div className="bg-surface border border-sand rounded-2xl p-6 shadow-warm-sm">
            <div className="flex items-center gap-2 pb-3 mb-4 border-b border-sand">
              <Compass className="w-4 h-4 text-warm-brown" />
              <h3 className="font-serif text-base font-bold text-deep-brown">
                Domain Interests ({profile.interests.length})
              </h3>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {profile.interests.map((interest) => (
                <span
                  key={interest}
                  className="px-3 py-1 rounded-full bg-cream border border-sand text-xs font-medium text-deep-brown"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Section 5: Target Opportunity Formats */}
        <div className="bg-surface border border-sand rounded-2xl p-6 shadow-warm-sm">
          <div className="flex items-center gap-2 pb-3 mb-4 border-b border-sand">
            <Briefcase className="w-4 h-4 text-warm-brown" />
            <h3 className="font-serif text-base font-bold text-deep-brown">
              Preferred Opportunity Formats
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {profile.preferredTypes.map((type) => (
              <TypeChip key={type} type={type} selected={true} />
            ))}
          </div>
        </div>
      </div>

      {/* Edit Profile Modal Dialog */}
      <Modal
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
        title="Edit Student Profile"
        maxWidth="lg"
      >
        <ProfileForm
          initialProfile={profile}
          onSubmit={handleUpdate}
          onCancel={() => setIsEditing(false)}
        />
      </Modal>
    </div>
  );
};

import { useMemo } from 'react';
import { useApp } from '../context/AppContext';

export function useProfile() {
  const { profile, loadingProfile, updateProfile, loadDemoUser, resetDemoUser } = useApp();

  const completeness = useMemo(() => {
    if (!profile) return 0;
    let score = 0;
    if (profile.name) score += 15;
    if (profile.branch) score += 15;
    if (profile.year) score += 15;
    if (profile.cgpa) score += 15;
    if (profile.skills && profile.skills.length >= 3) score += 20;
    else if (profile.skills?.length) score += 10;
    if (profile.interests && profile.interests.length >= 2) score += 10;
    if (profile.careerGoal) score += 10;
    return Math.min(100, score);
  }, [profile]);

  const completenessNudge = useMemo(() => {
    if (!profile) return 'Create your profile to start AI matching';
    if (!profile.skills || profile.skills.length < 4) {
      return 'Add 2 more skills to improve your match confidence';
    }
    if (!profile.careerGoal) {
      return 'Add a career target to unlock domain-specific fellowships';
    }
    if (!profile.interests || profile.interests.length < 3) {
      return 'Select your key interest tags to refine recommendations';
    }
    return 'Your profile is well optimized for top tier matches';
  }, [profile]);

  return {
    profile,
    loadingProfile,
    completeness,
    completenessNudge,
    updateProfile,
    loadDemoUser,
    resetDemoUser,
    hasProfile: !!profile,
  };
}

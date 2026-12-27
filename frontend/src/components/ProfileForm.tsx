import React, { useState } from 'react';
import {
  User,
  GraduationCap,
  Sparkles,
  MapPin,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  X,
  Briefcase,
  Award,
  Code2,
  Atom,
  Trophy,
  Compass,
} from 'lucide-react';
import { StudentProfile, OpportunityType, ExperienceLevel } from '../types';
import { useApp } from '../context/AppContext';

export interface ProfileFormProps {
  initialProfile?: Partial<StudentProfile>;
  onSubmit: (profile: StudentProfile) => void;
  onCancel?: () => void;
  isWizardMode?: boolean; // true for onboarding, false for edit profile
  isLoading?: boolean;
}

const COMMON_BRANCHES = [
  'AI & Data Science',
  'Computer Science',
  'Information Technology',
  'Mechanical Engineering',
  'Electronics & Communication',
  'Finance & Analytics',
  'Mathematics & Computing',
];

const SUGGESTED_SKILLS = [
  'Python',
  'Machine Learning',
  'SQL',
  'React',
  'CAD',
  'MATLAB',
  'Docker',
  'Financial Modeling',
  'Data Science',
  'Natural Language Processing',
  'C++',
  'Linux',
];

const SUGGESTED_INTERESTS = [
  'AI',
  'Data Science',
  'Open Source',
  'Robotics',
  'Fintech',
  'Clean Energy',
  'Quantitative Research',
  'Product Engineering',
  'Cybersecurity',
];

const SUGGESTED_GOALS = [
  'ML Engineer',
  'Data Scientist',
  'Robotics Systems Designer',
  'Financial Analyst',
  'Full Stack Developer',
  'AI Researcher',
];

const ALL_TYPES: { type: OpportunityType; label: string; icon: React.ReactNode }[] = [
  { type: 'Internship', label: 'Internships', icon: <Briefcase className="w-4 h-4" /> },
  { type: 'Scholarship', label: 'Scholarships', icon: <Award className="w-4 h-4" /> },
  { type: 'Hackathon', label: 'Hackathons', icon: <Code2 className="w-4 h-4" /> },
  { type: 'Research', label: 'Research Fellowships', icon: <Atom className="w-4 h-4" /> },
  { type: 'Competition', label: 'Competitions', icon: <Trophy className="w-4 h-4" /> },
  { type: 'Fellowship', label: 'Leadership Fellowships', icon: <Compass className="w-4 h-4" /> },
];

export const ProfileForm: React.FC<ProfileFormProps> = ({
  initialProfile,
  onSubmit,
  onCancel,
  isWizardMode = false,
  isLoading = false,
}) => {
  const { authUser, isDemo } = useApp();
  const [step, setStep] = useState(1);
  const [analyzingProgress, setAnalyzingProgress] = useState(false);
  const [analyzingStatus, setAnalyzingStatus] = useState('Scanning live opportunities...');

  // Form State
  const [name, setName] = useState(initialProfile?.name || '');
  const accountEmail = isDemo ? '' : authUser?.email || initialProfile?.email || '';
  const [degree, setDegree] = useState(initialProfile?.degree || 'B.Tech');
  const [branch, setBranch] = useState(initialProfile?.branch || 'AI & Data Science');
  const [customBranch, setCustomBranch] = useState('');
  const [year, setYear] = useState<number>(initialProfile?.year || 2);
  const [cgpa, setCgpa] = useState<string>(
    initialProfile?.cgpa ? initialProfile.cgpa.toString() : '7.6'
  );
  const [cgpaScale, setCgpaScale] = useState<'10' | 'percentage'>(
    initialProfile?.cgpaScale || '10'
  );

  const [skills, setSkills] = useState<string[]>(
    initialProfile?.skills || ['Python', 'Machine Learning', 'SQL', 'React']
  );
  const [skillInput, setSkillInput] = useState('');

  const [interests, setInterests] = useState<string[]>(
    initialProfile?.interests || ['AI', 'Data Science', 'Open Source']
  );

  const [location, setLocation] = useState(initialProfile?.location || 'Bengaluru, India');
  const [openToRemote, setOpenToRemote] = useState<boolean>(
    initialProfile?.openToRemote !== undefined ? initialProfile.openToRemote : true
  );
  const [careerGoal, setCareerGoal] = useState(initialProfile?.careerGoal || 'ML Engineer');

  const [preferredTypes, setPreferredTypes] = useState<OpportunityType[]>(
    initialProfile?.preferredTypes || ['Internship', 'Hackathon', 'Research', 'Scholarship']
  );
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>(
    (initialProfile?.experienceLevel as ExperienceLevel) || 'Beginner'
  );

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Skill management
  const addSkill = (s: string) => {
    const trimmed = s.trim();
    if (trimmed && !skills.some((item) => item.toLowerCase() === trimmed.toLowerCase())) {
      setSkills([...skills, trimmed]);
      setSkillInput('');
    }
  };

  const removeSkill = (s: string) => {
    setSkills(skills.filter((item) => item !== s));
  };

  // Interest toggle
  const toggleInterest = (i: string) => {
    if (interests.includes(i)) {
      setInterests(interests.filter((item) => item !== i));
    } else {
      setInterests([...interests, i]);
    }
  };

  // Type toggle
  const toggleType = (t: OpportunityType) => {
    if (preferredTypes.includes(t)) {
      setPreferredTypes(preferredTypes.filter((item) => item !== t));
    } else {
      setPreferredTypes([...preferredTypes, t]);
    }
  };

  // Step validation
  const validateStep = (s: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (s === 1) {
      if (!name.trim()) newErrors.name = 'Please provide your full name';
      const parsedCgpa = parseFloat(cgpa);
      if (isNaN(parsedCgpa) || parsedCgpa <= 0) {
        newErrors.cgpa = 'Please enter a valid numeric CGPA or percentage';
      } else if (cgpaScale === '10' && (parsedCgpa > 10 || parsedCgpa < 1)) {
        newErrors.cgpa = 'CGPA on a 10-point scale must be between 1.0 and 10.0';
      }
    } else if (s === 2) {
      if (skills.length === 0) {
        newErrors.skills = 'Please add at least 1 core technical or academic skill';
      }
    } else if (s === 3) {
      if (!location.trim()) newErrors.location = 'Please specify your current city or region';
    } else if (s === 4) {
      if (preferredTypes.length === 0) {
        newErrors.types = 'Please select at least 1 preferred opportunity type';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setStep((prev) => Math.max(1, prev - 1));
  };

  const handleSubmit = () => {
    if (!validateStep(step)) return;

    const finalBranch = branch === 'Other' ? customBranch : branch;
    const finalProfile: StudentProfile = {
      id: initialProfile?.id || 'me',
      name: name.trim(),
      email: accountEmail.trim() || undefined,
      degree,
      branch: finalBranch || 'AI & Data Science',
      year,
      cgpa: parseFloat(cgpa) || 7.5,
      cgpaScale,
      location: location.trim(),
      openToRemote,
      skills,
      interests,
      careerGoal: careerGoal.trim(),
      preferredTypes,
      experienceLevel:
        experienceLevel === 'Any' || experienceLevel === 'Not specified'
          ? 'Beginner'
          : experienceLevel,
    };

    if (isWizardMode) {
      // Show ~1.5s AI analyzing animation with rotating lines
      setAnalyzingProgress(true);
      setAnalyzingStatus('Scanning live opportunities...');
      setTimeout(() => {
        setAnalyzingStatus('Checking multi-variable eligibility criteria...');
      }, 500);
      setTimeout(() => {
        setAnalyzingStatus('Ranking personalized high-fit opportunities...');
      }, 1000);
      setTimeout(() => {
        onSubmit(finalProfile);
      }, 1500);
    } else {
      onSubmit(finalProfile);
    }
  };

  // If analyzing animation is playing
  if (analyzingProgress) {
    return (
      <div className="py-20 px-6 text-center max-w-md mx-auto flex flex-col items-center">
        <div className="relative w-20 h-20 mb-6 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-4 border-sand/40 animate-pulse" />
          <div className="absolute inset-0 rounded-full border-4 border-warm-brown border-t-transparent animate-spin" />
          <Sparkles className="w-8 h-8 text-warm-brown" />
        </div>
        <h3 className="font-serif text-2xl font-bold text-deep-brown mb-2">
          PRERANA is analyzing your profile…
        </h3>
        <p className="text-sm font-medium text-warm-brown animate-pulse">
          {analyzingStatus}
        </p>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Step Indicators for Wizard Mode */}
      {isWizardMode && (
        <div className="mb-8">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted-brown mb-2">
            <span>Step {step} of 4</span>
            <span>
              {step === 1
                ? 'Academic Basics'
                : step === 2
                ? 'Skills & Interests'
                : step === 3
                ? 'Goals & Location'
                : 'Preferences'}
            </span>
          </div>
          <div className="w-full bg-sand/50 h-2 rounded-full overflow-hidden flex">
            {[1, 2, 3, 4].map((s) => (
              <div
                key={s}
                className={`flex-1 h-full border-r border-cream last:border-none transition-all duration-300 ${
                  s <= step ? 'bg-warm-brown' : 'bg-sand/30'
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {/* STEP 1: Academic Basics */}
      {(!isWizardMode || step === 1) && (
        <div className="space-y-5 mb-8">
          <div className="border-b border-sand pb-3">
            <h3 className="font-serif text-lg font-bold text-deep-brown flex items-center gap-2">
              <User className="w-4 h-4 text-warm-brown" />
              <span>Academic Background</span>
            </h3>
            <p className="text-xs text-muted-brown">
              Used to evaluate grade cutoffs, target departments, and graduation cohorts.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-deep-brown mb-1">
                Full Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ananya Rao"
                className="w-full px-3.5 py-2.5 bg-surface border border-sand rounded-xl text-sm focus:border-warm-brown focus:outline-none"
              />
              {errors.name && (
                <p className="text-xs text-terracotta mt-1">{errors.name}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-deep-brown mb-1">
                Degree Program
              </label>
              <select
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-surface border border-sand rounded-xl text-sm focus:border-warm-brown focus:outline-none"
              >
                <option value="B.Tech">B.Tech / B.E.</option>
                <option value="B.Sc">B.Sc / BS</option>
                <option value="B.Com Honours">B.Com / Finance</option>
                <option value="M.Tech">M.Tech / M.E.</option>
                <option value="Dual Degree">Dual Degree (B.Tech + M.Tech)</option>
                <option value="Postgraduate">Postgraduate / MBA / MS</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-deep-brown mb-1">
                Account Email (used for verified deadline reminders)
              </label>
              <input
                type="email"
                value={accountEmail}
                readOnly
                placeholder={
                  isDemo
                    ? 'Email notifications disabled in Demo Preview'
                    : 'Signed-in Supabase Auth email'
                }
                className="w-full px-3.5 py-2.5 bg-beige/40 border border-sand rounded-xl text-sm text-muted-brown cursor-not-allowed focus:outline-none"
              />
              <p className="text-[11px] text-muted-brown mt-1">
                {isDemo
                  ? 'Demo accounts never receive email reminders.'
                  : 'Reminders go to your signed-in account email, with an unsubscribe link in every email.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-deep-brown mb-1">
                Branch / Discipline
              </label>
              <select
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-surface border border-sand rounded-xl text-sm focus:border-warm-brown focus:outline-none"
              >
                {COMMON_BRANCHES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
                <option value="Other">Other (Custom)</option>
              </select>
              {branch === 'Other' && (
                <input
                  type="text"
                  value={customBranch}
                  onChange={(e) => setCustomBranch(e.target.value)}
                  placeholder="Enter branch name"
                  className="mt-2 w-full px-3.5 py-2 bg-surface border border-sand rounded-xl text-sm"
                />
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-deep-brown mb-1">
                Academic Year
              </label>
              <select
                value={year}
                onChange={(e) => setYear(parseInt(e.target.value, 10))}
                className="w-full px-3.5 py-2.5 bg-surface border border-sand rounded-xl text-sm focus:border-warm-brown focus:outline-none"
              >
                <option value={1}>1st Year</option>
                <option value={2}>2nd Year</option>
                <option value={3}>3rd Year</option>
                <option value={4}>4th Year (Final)</option>
                <option value={5}>5th Year / Postgraduate</option>
              </select>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-semibold text-deep-brown">
                  Academic Score *
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setCgpaScale((prev) => (prev === '10' ? 'percentage' : '10'))
                  }
                  className="text-[11px] text-warm-brown underline font-medium"
                >
                  Switch to {cgpaScale === '10' ? 'Percentage' : '10-Scale CGPA'}
                </button>
              </div>
              <input
                type="number"
                step="0.1"
                value={cgpa}
                onChange={(e) => setCgpa(e.target.value)}
                placeholder={cgpaScale === '10' ? 'e.g. 7.6' : 'e.g. 78.5'}
                className="w-full px-3.5 py-2.5 bg-surface border border-sand rounded-xl text-sm focus:border-warm-brown focus:outline-none"
              />
              {errors.cgpa && (
                <p className="text-xs text-terracotta mt-1">{errors.cgpa}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: Skills & Interests */}
      {(!isWizardMode || step === 2) && (
        <div className="space-y-6 mb-8">
          <div className="border-b border-sand pb-3">
            <h3 className="font-serif text-lg font-bold text-deep-brown flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-warm-brown" />
              <span>Skills & Interest Matrix</span>
            </h3>
            <p className="text-xs text-muted-brown">
              Powers the 35% skill-overlap engine and 15% interest-alignment scoring.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-deep-brown mb-1.5">
              Technical & Core Skills *
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill(skillInput);
                  }
                }}
                placeholder="Type skill and press enter (e.g. PyTorch, React, SQL)"
                className="flex-1 px-3.5 py-2.5 bg-surface border border-sand rounded-xl text-sm focus:border-warm-brown focus:outline-none"
              />
              <button
                type="button"
                onClick={() => addSkill(skillInput)}
                className="px-4 py-2.5 bg-warm-brown text-white text-xs font-semibold rounded-xl hover:bg-warm-brown-hover"
              >
                Add
              </button>
            </div>

            {/* Current Skills Tags */}
            <div className="flex flex-wrap gap-1.5 min-h-[36px] p-2 bg-cream/70 border border-sand/70 rounded-xl mb-3">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-warm-brown text-white shadow-warm-sm"
                >
                  <span>{skill}</span>
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    className="hover:opacity-75 focus:outline-none"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              {skills.length === 0 && (
                <span className="text-xs text-muted-brown italic py-0.5">
                  No skills added yet. Click suggested skills below or type above.
                </span>
              )}
            </div>

            {/* Suggested Skills */}
            <div className="text-xs text-muted-brown">
              <span className="font-semibold text-deep-brown">Suggested: </span>
              {SUGGESTED_SKILLS.filter((s) => !skills.includes(s)).slice(0, 8).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => addSkill(s)}
                  className="inline-block mr-1.5 mb-1 text-[11px] px-2 py-0.5 rounded bg-beige/60 hover:bg-warm-brown/20 text-deep-brown border border-sand"
                >
                  +{s}
                </button>
              ))}
            </div>
            {errors.skills && (
              <p className="text-xs text-terracotta mt-1">{errors.skills}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-deep-brown mb-2">
              Domain Interests (Select all that apply)
            </label>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_INTERESTS.map((interest) => {
                const isSelected = interests.includes(interest);
                return (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => toggleInterest(interest)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                      isSelected
                        ? 'bg-warm-brown text-white border-warm-brown shadow-warm-sm'
                        : 'bg-surface text-muted-brown border-sand hover:text-deep-brown hover:bg-beige/30'
                    }`}
                  >
                    {interest}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: Goals & Location */}
      {(!isWizardMode || step === 3) && (
        <div className="space-y-6 mb-8">
          <div className="border-b border-sand pb-3">
            <h3 className="font-serif text-lg font-bold text-deep-brown flex items-center gap-2">
              <MapPin className="w-4 h-4 text-warm-brown" />
              <span>Location & Career Direction</span>
            </h3>
            <p className="text-xs text-muted-brown">
              Matches regional requirements and maps your aspirational trajectory.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-deep-brown mb-1">
                Current Location (City, Country) *
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Bengaluru, India"
                className="w-full px-3.5 py-2.5 bg-surface border border-sand rounded-xl text-sm focus:border-warm-brown focus:outline-none"
              />
              {errors.location && (
                <p className="text-xs text-terracotta mt-1">{errors.location}</p>
              )}
            </div>

            <div className="flex items-center pt-6">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={openToRemote}
                  onChange={(e) => setOpenToRemote(e.target.checked)}
                  className="w-4 h-4 text-warm-brown rounded border-sand focus:ring-warm-brown"
                />
                <span className="text-xs font-medium text-deep-brown">
                  Open to Remote and Global Opportunities
                </span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-deep-brown mb-1.5">
              Primary Career Target
            </label>
            <input
              type="text"
              value={careerGoal}
              onChange={(e) => setCareerGoal(e.target.value)}
              placeholder="e.g. ML Engineer"
              className="w-full px-3.5 py-2.5 bg-surface border border-sand rounded-xl text-sm focus:border-warm-brown focus:outline-none mb-2"
            />
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_GOALS.map((goal) => (
                <button
                  key={goal}
                  type="button"
                  onClick={() => setCareerGoal(goal)}
                  className={`text-[11px] px-2.5 py-1 rounded-md border transition-colors ${
                    careerGoal === goal
                      ? 'bg-warm-brown text-white border-warm-brown'
                      : 'bg-beige/40 text-muted-brown border-sand hover:text-deep-brown'
                  }`}
                >
                  {goal}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: Opportunity Preferences */}
      {(!isWizardMode || step === 4) && (
        <div className="space-y-6 mb-8">
          <div className="border-b border-sand pb-3">
            <h3 className="font-serif text-lg font-bold text-deep-brown flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-warm-brown" />
              <span>Opportunity Preferences</span>
            </h3>
            <p className="text-xs text-muted-brown">
              Tune your unified discovery stream to your target formats.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-deep-brown mb-2.5">
              Target Opportunity Formats (Select at least 1) *
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {ALL_TYPES.map(({ type, label, icon }) => {
                const isSelected = preferredTypes.includes(type);
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => toggleType(type)}
                    className={`p-3.5 rounded-xl border text-left flex items-start gap-2.5 transition-all ${
                      isSelected
                        ? 'bg-surface border-warm-brown ring-1 ring-warm-brown shadow-warm-sm'
                        : 'bg-cream/50 border-sand text-muted-brown hover:bg-surface'
                    }`}
                  >
                    <div
                      className={`p-2 rounded-lg flex-shrink-0 ${
                        isSelected ? 'bg-warm-brown text-white' : 'bg-sand/40 text-muted-brown'
                      }`}
                    >
                      {icon}
                    </div>
                    <div>
                      <div
                        className={`text-xs font-bold ${
                          isSelected ? 'text-deep-brown' : 'text-muted-brown'
                        }`}
                      >
                        {label}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
            {errors.types && (
              <p className="text-xs text-terracotta mt-1">{errors.types}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-deep-brown mb-2">
              Current Practical Experience Level
            </label>
            <div className="grid grid-cols-3 gap-3 text-xs">
              {(['Beginner', 'Intermediate', 'Advanced'] as ExperienceLevel[]).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setExperienceLevel(level)}
                  className={`py-3 px-3 rounded-xl border font-medium text-center transition-all ${
                    experienceLevel === level
                      ? 'bg-warm-brown text-white border-warm-brown shadow-warm-sm'
                      : 'bg-surface text-muted-brown border-sand hover:bg-beige/30'
                  }`}
                >
                  <div className="font-bold">{level}</div>
                  <div className="text-[10px] opacity-80 mt-0.5">
                    {level === 'Beginner'
                      ? 'Coursework & projects'
                      : level === 'Intermediate'
                      ? '1-2 internships/contributions'
                      : 'Extensive industry/research'}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="pt-6 border-t border-sand flex items-center justify-between gap-4">
        {isWizardMode ? (
          <>
            <div>
              {step > 1 && (
                <button
                  type="button"
                  onClick={handleBack}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-sand bg-surface text-deep-brown text-xs font-semibold hover:bg-beige/40 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
              )}
            </div>

            <div>
              {step < 4 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-warm-brown text-white text-xs font-bold hover:bg-warm-brown-hover transition-colors shadow-warm-sm"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-warm-brown text-white text-sm font-bold hover:bg-warm-brown-hover transition-colors shadow-warm"
                >
                  <CheckCircle2 className="w-4 h-4 text-cream" />
                  <span>Complete Setup & Discover</span>
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="flex items-center justify-end gap-3 w-full">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="px-5 py-2.5 rounded-xl border border-sand bg-surface text-deep-brown text-xs font-semibold hover:bg-beige/40 transition-colors"
              >
                Cancel
              </button>
            )}
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isLoading}
              className="px-6 py-2.5 rounded-xl bg-warm-brown text-white text-xs font-bold hover:bg-warm-brown-hover transition-colors shadow-warm-sm"
            >
              Save Profile Changes
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * PRERANA Core Matching Engine
 * 
 * NOTE FOR FASTAPI BACKEND INTEGRATION:
 * This module contains the deterministic matching algorithms and scoring logic.
 * In production, this module maps directly to the FastAPI service at:
 * `backend/app/services/matching_service.py`
 * 
 * Input: StudentProfile, Opportunity
 * Output: MatchResult with live computed score, criteria breakdown, and what-if insights.
 * 
 * Zero React/browser dependencies.
 */

import {
  StudentProfile,
  Opportunity,
  MatchResult,
  Criterion,
  MatchBand,
} from '../types';

/**
 * Standardize text for loose comparison
 */
function normalize(str: string): string {
  return str.toLowerCase().trim();
}

/**
 * Check if branch matches allowed branches list
 */
function matchesBranch(studentBranch: string, allowedBranches: string[]): boolean {
  if (!allowedBranches || allowedBranches.length === 0) return true;
  const s = normalize(studentBranch);
  return allowedBranches.some((b) => {
    const normB = normalize(b);
    return (
      normB === 'any' ||
      normB === 'all' ||
      normB === 'any engineering' ||
      s.includes(normB) ||
      normB.includes(s)
    );
  });
}

/**
 * Check location compatibility
 */
function matchesLocation(
  student: StudentProfile,
  opp: Opportunity
): { fits: boolean; reason: string } {
  if (opp.mode === 'Remote' || student.openToRemote) {
    return { fits: true, reason: 'Remote friendly' };
  }

  const sLoc = normalize(student.location);
  const oLoc = normalize(opp.location);

  if (sLoc.includes(oLoc) || oLoc.includes(sLoc)) {
    return { fits: true, reason: `${opp.location} location matched` };
  }

  return { fits: false, reason: `Requires on-site in ${opp.location}` };
}

/**
 * Check experience level compatibility
 */
function matchesExperience(
  studentLevel: string,
  requiredLevel: string
): { fits: boolean; isPartial: boolean; label: string } {
  if (!requiredLevel || requiredLevel === 'Any' || requiredLevel === 'Not specified') {
    return { fits: true, isPartial: false, label: 'Experience: Not specified (open to all levels)' };
  }

  const levels = ['Beginner', 'Intermediate', 'Advanced'];
  const sIdx = levels.indexOf(studentLevel);
  const rIdx = levels.indexOf(requiredLevel);

  if (sIdx >= rIdx) {
    return {
      fits: true,
      isPartial: false,
      label: `${studentLevel} level meets ${requiredLevel} requirement`,
    };
  }

  if (sIdx === rIdx - 1) {
    return {
      fits: false,
      isPartial: true,
      label: `Prefers ${requiredLevel}, you are ${studentLevel}`,
    };
  }

  return {
    fits: false,
    isPartial: false,
    label: `Requires ${requiredLevel} experience`,
  };
}

/**
 * Evaluates a single student against an opportunity.
 * Computes live criteria met/unmet, weighted score, band, template summary, and what-if improvements.
 */
export function evaluateMatch(
  student: StudentProfile,
  opp: Opportunity
): MatchResult {
  const criteria: Criterion[] = [];
  const flags = opp.eligibility.mandatoryFlags || {};

  // 1. Academic Year Criterion
  const hasYearRule = Boolean(opp.eligibility.years && opp.eligibility.years.length > 0);
  const yearAllowed = !hasYearRule || opp.eligibility.years.includes(student.year);
  const yearMandatory = hasYearRule ? (flags.years ?? true) : false;

  criteria.push({
    id: 'crit-year',
    label: !hasYearRule
      ? 'Academic year: Not specified'
      : yearAllowed
      ? `Year ${student.year} student`
      : `Year ${student.year} (Requires Year ${opp.eligibility.years.join(' or ')})`,
    status: yearAllowed ? 'met' : 'unmet',
    detail:
      opp.eligibility.yearsText ||
      (!hasYearRule
        ? 'No specific academic year restriction specified on the official page; not counted against eligibility.'
        : yearAllowed
        ? `Year ${student.year} is eligible for this opportunity`
        : `Opportunity open only to year(s): ${opp.eligibility.years.join(', ')}`),
    mandatory: yearMandatory,
    studentValue: `Year ${student.year}`,
    requiredValue:
      opp.eligibility.yearsText ||
      (hasYearRule ? `Year ${opp.eligibility.years.join(', ')}` : 'Not specified'),
  });

  // 2. Branch / Discipline Criterion
  const hasBranchRule = Boolean(opp.eligibility.branches && opp.eligibility.branches.length > 0);
  const branchAllowed = matchesBranch(student.branch, opp.eligibility.branches);
  const branchMandatory = hasBranchRule ? (flags.branches ?? true) : false;

  criteria.push({
    id: 'crit-branch',
    label: !hasBranchRule
      ? 'Discipline / branch: Not specified'
      : branchAllowed
      ? `${student.branch} student`
      : `${student.branch} (Requires ${opp.eligibility.branches[0]})`,
    status: branchAllowed ? 'met' : 'unmet',
    detail:
      opp.eligibility.branchesText ||
      (!hasBranchRule
        ? 'No branch restriction specified on the official page; not counted against eligibility.'
        : branchAllowed
        ? 'Your branch matches the eligible disciplines'
        : `Requires: ${opp.eligibility.branches.join(', ')}`),
    mandatory: branchMandatory,
    studentValue: student.branch,
    requiredValue:
      opp.eligibility.branchesText ||
      (hasBranchRule ? opp.eligibility.branches.join(', ') : 'Not specified'),
  });

  // 3. CGPA / Academic Cutoff Criterion (never penalize when Not specified)
  const rawMinCgpa = opp.eligibility.minCgpa;
  const hasCgpaRule = rawMinCgpa !== null && rawMinCgpa !== undefined && rawMinCgpa > 0;
  const minCgpa = hasCgpaRule ? rawMinCgpa : 0;
  const studentCgpa = student.cgpa ?? 0;
  const cgpaMandatory = hasCgpaRule ? (flags.minCgpa ?? false) : false;
  let cgpaStatus: 'met' | 'partial' | 'unmet' = 'met';

  if (!hasCgpaRule || studentCgpa >= minCgpa) {
    cgpaStatus = 'met';
  } else if (studentCgpa >= minCgpa - 0.6) {
    cgpaStatus = 'partial';
  } else {
    cgpaStatus = 'unmet';
  }

  const cgpaReqLabel = opp.eligibility.minCgpaText || (hasCgpaRule ? `${minCgpa.toFixed(2)}+` : 'Not specified');

  criteria.push({
    id: 'crit-cgpa',
    label: !hasCgpaRule
      ? 'Minimum CGPA: Not specified'
      : cgpaStatus === 'met'
      ? `CGPA ${studentCgpa.toFixed(1)} meets requirement (${cgpaReqLabel})`
      : `Minimum CGPA: ${cgpaReqLabel}, Your CGPA: ${studentCgpa.toFixed(1)}`,
    status: cgpaStatus,
    detail: !hasCgpaRule
      ? 'No minimum CGPA cutoff stated on the official page; not counted against eligibility.'
      : cgpaStatus === 'met'
      ? `Your CGPA of ${studentCgpa.toFixed(1)} meets or exceeds ${cgpaReqLabel}`
      : cgpaMandatory
      ? `Hard cutoff of ${cgpaReqLabel} required (Your CGPA: ${studentCgpa.toFixed(1)})`
      : `Minimum requirement: ${cgpaReqLabel} (Your CGPA: ${studentCgpa.toFixed(1)})`,
    mandatory: cgpaMandatory,
    studentValue: studentCgpa.toFixed(1),
    requiredValue: cgpaReqLabel,
  });

  // 4. Skills Match Criterion
  const studentSkillsNorm = (student.skills || []).map(normalize);

  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  opp.skillsRequired.forEach((reqSkill) => {
    const isMatched = studentSkillsNorm.some((s) => s.includes(normalize(reqSkill)) || normalize(reqSkill).includes(s));
    if (isMatched) {
      matchedSkills.push(reqSkill);
    } else {
      missingSkills.push(reqSkill);
    }
  });

  const skillCoverage = opp.skillsRequired.length > 0
    ? matchedSkills.length / opp.skillsRequired.length
    : 1;

  const skillsMandatory = flags.skills ?? false;
  let skillsStatus: 'met' | 'partial' | 'unmet' = 'met';
  if (opp.skillsRequired.length === 0 || skillCoverage >= 0.7) {
    skillsStatus = 'met';
  } else if (skillCoverage >= 0.3) {
    skillsStatus = 'partial';
  } else {
    skillsStatus = 'unmet';
  }

  const skillLabel =
    opp.skillsRequired.length === 0
      ? 'Required skills: Not specified'
      : matchedSkills.length > 0
      ? `${matchedSkills.slice(0, 2).join(' & ')} skill${matchedSkills.length > 1 ? 's' : ''} matched`
      : 'No required skills matched yet';

  criteria.push({
    id: 'crit-skills',
    label: skillLabel,
    status: skillsStatus,
    detail:
      opp.skillsRequired.length === 0
        ? 'No specific technical skills listed on the official page; not counted against eligibility.'
        : `Matched ${matchedSkills.length} of ${opp.skillsRequired.length} listed skills (${matchedSkills.join(', ') || 'none'})`,
    mandatory: skillsMandatory,
    studentValue: matchedSkills.join(', ') || 'None',
    requiredValue: opp.skillsRequired.join(', ') || 'Not specified',
  });

  // 5. Location / Mode Criterion
  const locFit = matchesLocation(student, opp);
  const locMandatory = flags.location ?? false;

  criteria.push({
    id: 'crit-location',
    label: locFit.fits
      ? `${opp.mode === 'Remote' ? 'Remote' : opp.location} location matched`
      : `Location requires ${opp.location}`,
    status: locFit.fits ? 'met' : 'unmet',
    detail: locFit.reason,
    mandatory: locMandatory,
    studentValue: student.openToRemote ? `${student.location} (Remote open)` : student.location,
    requiredValue: opp.mode === 'Remote' ? 'Remote' : `${opp.location} (${opp.mode})`,
  });

  // 6. Experience Level Criterion
  const hasExpRule = Boolean(
    opp.eligibility.experience &&
      opp.eligibility.experience !== 'Any' &&
      opp.eligibility.experience !== 'Not specified'
  );
  const expFit = matchesExperience(student.experienceLevel, opp.eligibility.experience);
  const expMandatory = hasExpRule ? (flags.experience ?? false) : false;

  criteria.push({
    id: 'crit-experience',
    label: expFit.label,
    status: expFit.fits ? 'met' : expFit.isPartial ? 'partial' : 'unmet',
    detail: !hasExpRule
      ? 'No minimum experience level specified on the official page; not counted against eligibility.'
      : `Opportunity calls for ${opp.eligibility.experience} level; you indicated ${student.experienceLevel}`,
    mandatory: expMandatory,
    studentValue: student.experienceLevel,
    requiredValue: hasExpRule ? opp.eligibility.experience : 'Not specified',
  });

  // Calculate Criteria Totals
  const criteriaTotal = criteria.length;
  const criteriaMet = criteria.filter((c) => c.status === 'met').length;

  // Check Mandatory failures
  const mandatoryFailed = criteria.some((c) => c.mandatory && c.status === 'unmet');
  const isLikelyIneligible = mandatoryFailed;

  // Check if ONLY non-mandatory CGPA is the failing criterion
  const failingCriteria = criteria.filter((c) => c.status !== 'met');
  const hasOnlyNonMandatoryCgpaFail =
    hasCgpaRule &&
    failingCriteria.length === 1 &&
    failingCriteria[0].id === 'crit-cgpa' &&
    !failingCriteria[0].mandatory;

  // ----------------------------------------------------
  // WEIGHTED SCORING BLEND (0 to 100)
  // 1. Skill overlap: 35%
  // 2. Hard eligibility criteria (year, branch, cgpa): 30%
  // 3. Interest & goal alignment: 15%
  // 4. Location fit: 10%
  // 5. Preferred opportunity type: 5%
  // 6. Experience fit: 5%
  // ----------------------------------------------------

  // 1. Skill Score (35 max)
  const skillScore = skillCoverage * 35;

  // 2. Hard Eligibility Score (30 max)
  let hardScore = 0;
  if (yearAllowed) hardScore += 10;
  if (branchAllowed) hardScore += 10;
  if (cgpaStatus === 'met') hardScore += 10;
  else if (cgpaStatus === 'partial') hardScore += 6;
  else hardScore += 2;

  // 3. Interest & Career Goal Alignment (15 max)
  let interestScore = 0;
  const studentInterestsNorm = (student.interests || []).map(normalize);
  const oppInterestsNorm = (opp.interestsTags || []).map(normalize);
  const matchingInterests = studentInterestsNorm.filter((i) =>
    oppInterestsNorm.some((oi) => oi.includes(i) || i.includes(oi))
  );

  if (oppInterestsNorm.length > 0) {
    const interestCoverage = matchingInterests.length / Math.min(oppInterestsNorm.length, 3);
    interestScore += Math.min(10, interestCoverage * 10);
  } else {
    interestScore += 8;
  }

  // Career goal keyword match
  if (student.careerGoal) {
    const goalNorm = normalize(student.careerGoal);
    const titleNorm = normalize(opp.title);
    const descNorm = normalize(opp.description);
    if (titleNorm.includes(goalNorm) || descNorm.includes(goalNorm)) {
      interestScore += 5;
    } else if (oppInterestsNorm.some((oi) => goalNorm.includes(oi) || oi.includes(goalNorm))) {
      interestScore += 4;
    } else {
      interestScore += 2;
    }
  } else {
    interestScore += 3;
  }

  // 4. Location Fit (10 max)
  const locScore = locFit.fits ? 10 : 2;

  // 5. Preferred Type (5 max)
  const typeFit = (student.preferredTypes || []).includes(opp.type);
  const typeScore = typeFit ? 5 : 2;

  // 6. Experience Fit (5 max)
  let expScore = 0;
  if (expFit.fits) expScore = 5;
  else if (expFit.isPartial) expScore = 3;
  else expScore = 1;

  let rawScore = Math.round(
    skillScore + hardScore + interestScore + locScore + typeScore + expScore
  );

  // Mandatory failure penalty: capped at 55 and flagged likely ineligible
  if (mandatoryFailed) {
    rawScore = Math.min(55, Math.max(25, rawScore - 25));
  } else {
    // Non-mandatory CGPA miss shouldn't drop an otherwise stellar match below ~90-93%
    // If only non-mandatory CGPA failed and everything else was top-tier, clamp to ~92%
    if (hasOnlyNonMandatoryCgpaFail && rawScore >= 88) {
      rawScore = 92;
    }
  }

  const score = Math.max(10, Math.min(99, rawScore));

  // Determine Band
  let band: MatchBand;
  if (score >= 90) band = 'Excellent Match';
  else if (score >= 75) band = 'Strong Match';
  else if (score >= 60) band = 'Good Match';
  else band = 'Low Match';

  // Generate AI Summary Sentence
  let aiSummary = '';
  if (band === 'Excellent Match') {
    if (hasOnlyNonMandatoryCgpaFail) {
      aiSummary = `Strong fit: your skills cover ${matchedSkills.length} required skill${matchedSkills.length > 1 ? 's' : ''}, and you meet the year and location criteria. One gap: CGPA.`;
    } else {
      aiSummary = `Exceptional fit: your background in ${student.branch} and skills in ${matchedSkills.slice(0, 2).join(', ')} strongly align with all core criteria.`;
    }
  } else if (band === 'Strong Match') {
    if (missingSkills.length > 0) {
      aiSummary = `Strong match: academic eligibility and branch align well; picking up ${missingSkills[0]} would make your profile stand out further.`;
    } else {
      aiSummary = `Strong match: your coursework and interests align with ${opp.organization}'s scope.`;
    }
  } else if (band === 'Good Match') {
    if (mandatoryFailed) {
      aiSummary = `Fair match on skills, but check the mandatory eligibility requirements before applying.`;
    } else {
      aiSummary = `Good potential: your foundation is relevant, though some specific skill or CGPA criteria differ.`;
    }
  } else {
    aiSummary = `Low match: significant divergence in required skills or eligibility prerequisites.`;
  }

  // Generate "Improve your match" What-if Insights (up to 2)
  const improvementInsights: { text: string; newScore?: number }[] = [];

  // What-if 1: Missing skill
  if (missingSkills.length > 0) {
    const firstMissing = missingSkills[0];
    const simulatedStudent: StudentProfile = {
      ...student,
      skills: [...student.skills, firstMissing],
    };
    const simResult = evaluateMatchInternalNoRecurse(simulatedStudent, opp);
    if (simResult > score) {
      improvementInsights.push({
        text: `Add ${firstMissing} to your skills → ${simResult}% match`,
        newScore: simResult,
      });
    }
  }

  // What-if 2: CGPA bump
  if (hasCgpaRule && cgpaStatus !== 'met' && minCgpa > studentCgpa) {
    const simulatedStudent: StudentProfile = {
      ...student,
      cgpa: minCgpa,
    };
    const simResult = evaluateMatchInternalNoRecurse(simulatedStudent, opp);
    improvementInsights.push({
      text: `Reaching CGPA ${minCgpa.toFixed(1)} would make you fully eligible (${simResult}% match)`,
      newScore: simResult,
    });
  }

  // What-if 3: Open to remote / location if location was unmet
  if (!locFit.fits && improvementInsights.length < 2) {
    const simulatedStudent: StudentProfile = {
      ...student,
      openToRemote: true,
    };
    const simResult = evaluateMatchInternalNoRecurse(simulatedStudent, opp);
    improvementInsights.push({
      text: `Enabling remote preference raises match to ${simResult}%`,
      newScore: simResult,
    });
  }

  return {
    opportunityId: opp.id,
    score,
    band,
    criteriaMet,
    criteriaTotal,
    criteria,
    matchedSkills,
    missingSkills,
    aiSummary,
    isLikelyIneligible,
    hasOnlyNonMandatoryCgpaFail,
    improvementInsights: improvementInsights.slice(0, 2),
  };
}

/**
 * Lightweight internal evaluator to prevent recursion when calculating what-ifs
 */
function evaluateMatchInternalNoRecurse(student: StudentProfile, opp: Opportunity): number {
  const flags = opp.eligibility.mandatoryFlags || {};
  const yearAllowed =
    !opp.eligibility.years ||
    opp.eligibility.years.length === 0 ||
    opp.eligibility.years.includes(student.year);
  const branchAllowed = matchesBranch(student.branch, opp.eligibility.branches);
  const minCgpa = opp.eligibility.minCgpa ?? 0;
  const studentCgpa = student.cgpa ?? 0;

  let cgpaStatus = 'met';
  if (studentCgpa < minCgpa) {
    cgpaStatus = studentCgpa >= minCgpa - 0.6 ? 'partial' : 'unmet';
  }

  const studentSkillsNorm = (student.skills || []).map(normalize);
  const matched = (opp.skillsRequired || []).filter((req) =>
    studentSkillsNorm.some((s) => s.includes(normalize(req)) || normalize(req).includes(s))
  );
  const coverage = opp.skillsRequired.length > 0 ? matched.length / opp.skillsRequired.length : 1;
  const locFit = matchesLocation(student, opp);

  let raw = coverage * 35;
  if (yearAllowed) raw += 10;
  if (branchAllowed) raw += 10;
  if (cgpaStatus === 'met') raw += 10;
  else if (cgpaStatus === 'partial') raw += 6;
  else raw += 2;

  raw += 12; // average interest fit
  raw += locFit.fits ? 10 : 2;
  raw += (student.preferredTypes || []).includes(opp.type) ? 5 : 2;
  raw += 4; // exp fit

  const mandatoryFailed =
    ((flags.years ?? true) && !yearAllowed) ||
    ((flags.branches ?? true) && !branchAllowed) ||
    ((flags.minCgpa ?? false) && cgpaStatus === 'unmet');

  if (mandatoryFailed) {
    return Math.min(55, Math.max(25, Math.round(raw - 25)));
  }

  return Math.min(99, Math.max(10, Math.round(raw)));
}

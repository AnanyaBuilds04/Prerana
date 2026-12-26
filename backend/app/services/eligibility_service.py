from typing import List, Tuple

from app.schemas import Criterion, Opportunity, StudentProfile
from app.services.nlp_service import match_skill_lists, normalize_text, terms_match


def _normalize_cgpa_to_10(cgpa: float, scale: str) -> float:
    if scale == "percentage":
        # Convert percentage (e.g. 78.5%) to approximate 10-point CGPA
        return round(cgpa / 10.0, 2)
    return float(cgpa)


def _matches_branch(student_branch: str, allowed_branches: List[str]) -> bool:
    if not allowed_branches:
        return True
    s = normalize_text(student_branch)
    for b in allowed_branches:
        nb = normalize_text(b)
        if nb in ("any", "all", "any engineering", "any discipline"):
            return True
        if s in nb or nb in s or terms_match(student_branch, b):
            return True
    return False


def _matches_location(student: StudentProfile, opp: Opportunity) -> Tuple[bool, str]:
    if opp.mode == "Remote" or student.openToRemote:
        return True, "Remote friendly"

    s_loc = normalize_text(student.location)
    o_loc = normalize_text(opp.location)
    if s_loc and o_loc and (s_loc in o_loc or o_loc in s_loc):
        return True, f"{opp.location} location matched"

    # Compare city or country tokens
    s_parts = {p.strip() for p in s_loc.replace("/", ",").split(",") if p.strip()}
    o_parts = {p.strip() for p in o_loc.replace("/", ",").split(",") if p.strip()}
    if s_parts & o_parts:
        return True, f"{opp.location} location matched"

    return False, f"Requires on-site in {opp.location}"


def _matches_experience(
    student_level: str, required_level: str
) -> Tuple[bool, bool, str]:
    if not required_level or required_level == "Any":
        return True, False, "All experience levels welcome"

    levels = ["Beginner", "Intermediate", "Advanced"]
    s_idx = levels.index(student_level) if student_level in levels else 0
    r_idx = levels.index(required_level) if required_level in levels else 0

    if s_idx >= r_idx:
        return True, False, f"{student_level} level meets {required_level} requirement"
    if s_idx == r_idx - 1:
        return False, True, f"Prefers {required_level}, you are {student_level}"
    return False, False, f"Requires {required_level} experience"


def evaluate_eligibility(
    student: StudentProfile, opp: Opportunity
) -> dict:
    """
    Rule-based eligibility evaluator for year, branch, CGPA, skills (with NLP synonyms),
    location, and experience. Returns structured criteria plus matching & missing details.
    """
    criteria: List[Criterion] = []
    elig = opp.eligibility
    flags = elig.mandatoryFlags

    # 1. Academic Year
    year_allowed = not elig.years or student.year in elig.years
    year_mandatory = flags.years if flags.years is not None else True
    years_str = ", ".join(str(y) for y in elig.years) if elig.years else "Any"
    criteria.append(
        Criterion(
            id="crit-year",
            label=(
                f"Year {student.year} student"
                if year_allowed
                else f"Year {student.year} (Requires Year {' or '.join(str(y) for y in elig.years)})"
            ),
            status="met" if year_allowed else "unmet",
            detail=(
                f"Year {student.year} is eligible for this role"
                if year_allowed
                else f"Opportunity open only to year(s): {years_str}"
            ),
            mandatory=year_mandatory,
            studentValue=f"Year {student.year}",
            requiredValue=f"Year {years_str}" if elig.years else "Any Year",
        )
    )

    # 2. Branch / Discipline
    branch_allowed = _matches_branch(student.branch, elig.branches)
    branch_mandatory = flags.branches if flags.branches is not None else True
    criteria.append(
        Criterion(
            id="crit-branch",
            label=(
                f"{student.branch} student"
                if branch_allowed
                else f"{student.branch} (Requires {elig.branches[0] if elig.branches else 'specific branch'})"
            ),
            status="met" if branch_allowed else "unmet",
            detail=(
                "Your branch matches the eligible disciplines"
                if branch_allowed
                else f"Requires: {', '.join(elig.branches)}"
            ),
            mandatory=branch_mandatory,
            studentValue=student.branch,
            requiredValue=", ".join(elig.branches) if elig.branches else "Any discipline",
        )
    )

    # 3. CGPA / Academic Cutoff
    min_cgpa = float(elig.minCgpa or 0.0)
    student_cgpa_10 = _normalize_cgpa_to_10(student.cgpa, student.cgpaScale)
    cgpa_mandatory = flags.minCgpa if flags.minCgpa is not None else False

    if student_cgpa_10 >= min_cgpa:
        cgpa_status = "met"
    elif student_cgpa_10 >= min_cgpa - 0.6:
        cgpa_status = "partial"
    else:
        cgpa_status = "unmet"

    criteria.append(
        Criterion(
            id="crit-cgpa",
            label=(
                f"CGPA {student_cgpa_10:.1f} meets requirement ({min_cgpa:.1f}+)"
                if cgpa_status == "met"
                else f"Minimum CGPA: {min_cgpa:.1f}, Your CGPA: {student_cgpa_10:.1f}"
            ),
            status=cgpa_status,  # type: ignore
            detail=(
                f"Your CGPA of {student_cgpa_10:.1f} meets or exceeds {min_cgpa:.1f}"
                if cgpa_status == "met"
                else (
                    f"Hard cutoff of {min_cgpa:.1f} required (Your CGPA: {student_cgpa_10:.1f})"
                    if cgpa_mandatory
                    else f"Minimum CGPA: {min_cgpa:.1f} preferred (Your CGPA: {student_cgpa_10:.1f} - flexible)"
                )
            ),
            mandatory=cgpa_mandatory,
            studentValue=f"{student_cgpa_10:.1f}",
            requiredValue=f"{min_cgpa:.1f}+" if min_cgpa > 0 else "No cutoff",
        )
    )

    # 4. Skills (NLP related-term matching)
    matched_skills, missing_skills = match_skill_lists(
        student.skills, opp.skillsRequired
    )
    skill_coverage = (
        len(matched_skills) / len(opp.skillsRequired)
        if opp.skillsRequired
        else 1.0
    )
    skills_mandatory = flags.skills if flags.skills is not None else False
    if skill_coverage >= 0.7:
        skills_status = "met"
    elif skill_coverage >= 0.3:
        skills_status = "partial"
    else:
        skills_status = "unmet"

    skill_label = (
        f"{' & '.join(matched_skills[:2])} skill{'s' if len(matched_skills) > 1 else ''} matched"
        if matched_skills
        else "No required skills matched yet"
    )
    criteria.append(
        Criterion(
            id="crit-skills",
            label=skill_label,
            status=skills_status,  # type: ignore
            detail=(
                f"Matched {len(matched_skills)} of {len(opp.skillsRequired)} required skills "
                f"({', '.join(matched_skills) if matched_skills else 'none'})"
            ),
            mandatory=skills_mandatory,
            studentValue=", ".join(matched_skills) if matched_skills else "None",
            requiredValue=", ".join(opp.skillsRequired) if opp.skillsRequired else "None",
        )
    )

    # 5. Location / Work Mode
    loc_fits, loc_reason = _matches_location(student, opp)
    loc_mandatory = flags.location if flags.location is not None else False
    criteria.append(
        Criterion(
            id="crit-location",
            label=(
                f"{'Remote' if opp.mode == 'Remote' else opp.location} location matched"
                if loc_fits
                else f"Location requires {opp.location}"
            ),
            status="met" if loc_fits else "unmet",
            detail=loc_reason,
            mandatory=loc_mandatory,
            studentValue=(
                f"{student.location} (Remote open)"
                if student.openToRemote
                else student.location
            ),
            requiredValue="Remote" if opp.mode == "Remote" else f"{opp.location} ({opp.mode})",
        )
    )

    # 6. Experience Level
    exp_fits, exp_partial, exp_label = _matches_experience(
        student.experienceLevel, elig.experience
    )
    exp_mandatory = flags.experience if flags.experience is not None else False
    exp_status = "met" if exp_fits else ("partial" if exp_partial else "unmet")
    criteria.append(
        Criterion(
            id="crit-experience",
            label=exp_label,
            status=exp_status,  # type: ignore
            detail=f"Opportunity calls for {elig.experience} level; you indicated {student.experienceLevel}",
            mandatory=exp_mandatory,
            studentValue=student.experienceLevel,
            requiredValue=elig.experience,
        )
    )

    criteria_total = len(criteria)
    criteria_met = sum(1 for c in criteria if c.status == "met")
    mandatory_failed = any(c.mandatory and c.status == "unmet" for c in criteria)
    failing_criteria = [c for c in criteria if c.status != "met"]
    has_only_non_mandatory_cgpa_fail = (
        len(failing_criteria) == 1
        and failing_criteria[0].id == "crit-cgpa"
        and not failing_criteria[0].mandatory
    )

    return {
        "criteria": criteria,
        "criteriaMet": criteria_met,
        "criteriaTotal": criteria_total,
        "matchedSkills": matched_skills,
        "missingSkills": missing_skills,
        "isLikelyIneligible": mandatory_failed,
        "hasOnlyNonMandatoryCgpaFail": has_only_non_mandatory_cgpa_fail,
        "minCgpa": min_cgpa,
        "studentCgpa10": student_cgpa_10,
        "cgpaStatus": cgpa_status,
        "locFits": loc_fits,
    }

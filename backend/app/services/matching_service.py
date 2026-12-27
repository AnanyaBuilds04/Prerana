from typing import List

from app.schemas import (
    ImprovementInsight,
    MatchBand,
    MatchResult,
    Opportunity,
    StudentProfile,
)
from app.services.eligibility_service import evaluate_eligibility
from app.services.ml_service import ml_service


def _score_to_band(score: int) -> MatchBand:
    if score >= 90:
        return "Excellent Match"
    if score >= 75:
        return "Strong Match"
    if score >= 60:
        return "Good Match"
    return "Low Match"


def _build_ai_summary(
    student: StudentProfile,
    opp: Opportunity,
    band: MatchBand,
    elig_info: dict,
) -> str:
    matched_skills: List[str] = elig_info["matchedSkills"]
    missing_skills: List[str] = elig_info["missingSkills"]
    has_only_cgpa_fail: bool = elig_info["hasOnlyNonMandatoryCgpaFail"]
    is_ineligible: bool = elig_info["isLikelyIneligible"]

    if is_ineligible:
        unmet_mandatory = [
            c.id.replace("crit-", "")
            for c in elig_info["criteria"]
            if c.mandatory and c.status == "unmet"
        ]
        return (
            f"ML skill affinity evaluated, but mandatory eligibility rules "
            f"({', '.join(unmet_mandatory)}) are currently unmet."
        )

    if band == "Excellent Match":
        if has_only_cgpa_fail:
            return (
                f"Strong fit: your skills cover {len(matched_skills)} required skill"
                f"{'s' if len(matched_skills) != 1 else ''}, and you meet the year and location criteria. One gap: CGPA."
            )
        top_skills = ", ".join(matched_skills[:2]) or "your technical foundation"
        return (
            f"Exceptional fit: your background in {student.branch} and skills in "
            f"{top_skills} strongly align with all core criteria."
        )
    if band == "Strong Match":
        if missing_skills:
            return (
                f"Strong match: academic eligibility and branch align well; picking up "
                f"{missing_skills[0]} would boost your ML match probability further."
            )
        return (
            f"Strong match: your coursework and interests align with "
            f"{opp.organization}'s scope."
        )
    if band == "Good Match":
        return (
            "Good potential: your foundation is relevant, though adding a few target "
            "skills or interests would raise your model score."
        )
    return (
        "Low match: significant divergence in required skills, domain interests, "
        "or eligibility prerequisites."
    )


def _build_improvement_insights(
    student: StudentProfile,
    opp: Opportunity,
    current_score: int,
    elig_info: dict,
) -> List[ImprovementInsight]:
    insights: List[ImprovementInsight] = []
    missing_skills: List[str] = elig_info["missingSkills"]

    # Simulate adding the first missing skill through the ML model
    if missing_skills:
        first_missing = missing_skills[0]
        sim_prob = ml_service.predict_single(
            student.skills + [first_missing],
            student.interests,
            opp.skillsRequired,
            opp.interestsTags,
        )
        sim_score = max(0, min(100, int(round(sim_prob * 100))))
        if sim_score > current_score:
            insights.append(
                ImprovementInsight(
                    text=f"Add {first_missing} to your skills → {sim_score}% ML match",
                    newScore=sim_score,
                )
            )

    # Rule-based CGPA eligibility improvement insight
    if (
        elig_info.get("hasCgpaRule")
        and elig_info["cgpaStatus"] != "met"
        and elig_info["minCgpa"] > elig_info["studentCgpa10"]
    ):
        insights.append(
            ImprovementInsight(
                text=f"Reaching CGPA {elig_info['minCgpa']:.2f} satisfies the academic cutoff",
            )
        )

    # Rule-based Remote preference insight
    if not elig_info["locFits"] and len(insights) < 2:
        insights.append(
            ImprovementInsight(
                text="Enabling remote/relocation flexibility satisfies the location criterion",
            )
        )

    return insights[:2]


def evaluate_matches_batch(
    student: StudentProfile, opportunities: List[Opportunity]
) -> List[MatchResult]:
    """
    Score all opportunities using the trained ML model probability (make_features + predict_proba),
    then enrich each with deterministic eligibility rules and NLP skill matching.
    """
    if not opportunities:
        return []

    opp_inputs = [(opp.skillsRequired, opp.interestsTags) for opp in opportunities]
    probs = ml_service.predict_batch(student.skills, student.interests, opp_inputs)

    results: List[MatchResult] = []
    for opp, prob in zip(opportunities, probs):
        score = max(0, min(100, int(round(prob * 100))))
        band = _score_to_band(score)
        elig_info = evaluate_eligibility(student, opp)
        ai_summary = _build_ai_summary(student, opp, band, elig_info)
        insights = _build_improvement_insights(student, opp, score, elig_info)

        results.append(
            MatchResult(
                opportunityId=opp.id,
                score=score,
                band=band,
                criteriaMet=elig_info["criteriaMet"],
                criteriaTotal=elig_info["criteriaTotal"],
                criteria=elig_info["criteria"],
                matchedSkills=elig_info["matchedSkills"],
                missingSkills=elig_info["missingSkills"],
                aiSummary=ai_summary,
                isLikelyIneligible=elig_info["isLikelyIneligible"],
                hasOnlyNonMandatoryCgpaFail=elig_info["hasOnlyNonMandatoryCgpaFail"],
                improvementInsights=insights,
                mlProbability=round(prob, 4),
            )
        )

    return results


def evaluate_single_match(
    student: StudentProfile, opp: Opportunity
) -> MatchResult:
    return evaluate_matches_batch(student, [opp])[0]

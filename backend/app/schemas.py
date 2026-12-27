from typing import Dict, List, Literal, Optional
from pydantic import BaseModel, Field

OpportunityType = Literal[
    "Internship",
    "Scholarship",
    "Hackathon",
    "Research",
    "Competition",
    "Fellowship",
]
WorkMode = Literal["Remote", "On-site", "Hybrid"]
ExperienceLevel = Literal["Beginner", "Intermediate", "Advanced", "Any", "Not specified"]
CriterionStatus = Literal["met", "partial", "unmet"]
MatchBand = Literal["Excellent Match", "Strong Match", "Good Match", "Low Match"]


class MandatoryFlags(BaseModel):
    years: Optional[bool] = None
    branches: Optional[bool] = None
    minCgpa: Optional[bool] = None
    skills: Optional[bool] = None
    location: Optional[bool] = None
    experience: Optional[bool] = None


class EligibilityRules(BaseModel):
    years: List[int] = Field(default_factory=list)
    yearsText: Optional[str] = None
    branches: List[str] = Field(default_factory=list)
    branchesText: Optional[str] = None
    minCgpa: Optional[float] = None
    minCgpaText: Optional[str] = None
    eligibilitySummary: Optional[str] = None
    mandatoryFlags: MandatoryFlags = Field(default_factory=MandatoryFlags)
    countries: List[str] = Field(default_factory=list)
    experience: ExperienceLevel = "Not specified"


class Opportunity(BaseModel):
    id: str
    title: str
    organization: str
    type: OpportunityType
    mode: WorkMode
    location: str
    deadline: Optional[str] = None
    postedAt: Optional[str] = None
    dateChecked: Optional[str] = None
    description: str
    benefits: List[str] = Field(default_factory=list)
    applyUrl: str
    officialUrl: Optional[str] = None
    skillsRequired: List[str] = Field(default_factory=list)
    interestsTags: List[str] = Field(default_factory=list)
    eligibility: EligibilityRules
    stipendOrPrize: Optional[str] = None
    sourceName: Optional[str] = "official_verified"
    sourceUrl: Optional[str] = None
    approvalStatus: Optional[Literal["approved", "pending", "rejected"]] = "approved"


class StudentProfile(BaseModel):
    id: str
    name: str
    email: Optional[str] = None
    branch: str
    degree: str
    year: int
    cgpa: float
    cgpaScale: Literal["10", "percentage"] = "10"
    location: str
    openToRemote: bool = True
    skills: List[str] = Field(default_factory=list)
    interests: List[str] = Field(default_factory=list)
    careerGoal: str = ""
    preferredTypes: List[OpportunityType] = Field(default_factory=list)
    experienceLevel: Literal["Beginner", "Intermediate", "Advanced"] = "Beginner"


class Criterion(BaseModel):
    id: str
    label: str
    status: CriterionStatus
    detail: str
    mandatory: bool
    studentValue: str
    requiredValue: str


class ImprovementInsight(BaseModel):
    text: str
    newScore: Optional[int] = None


class MatchResult(BaseModel):
    opportunityId: str
    score: int
    band: MatchBand
    criteriaMet: int
    criteriaTotal: int
    criteria: List[Criterion]
    matchedSkills: List[str]
    missingSkills: List[str]
    aiSummary: str
    isLikelyIneligible: bool
    hasOnlyNonMandatoryCgpaFail: bool
    improvementInsights: List[ImprovementInsight] = Field(default_factory=list)
    mlProbability: Optional[float] = None


class NotificationItem(BaseModel):
    id: str
    title: str
    message: str
    type: Literal["deadline", "match", "system"]
    opportunityId: Optional[str] = None
    timestamp: str
    read: bool = False


class ReminderTriggerResponse(BaseModel):
    sentCount: int
    skippedDuplicates: int
    mode: str
    recipientEmail: Optional[str] = None
    opportunitiesNotified: List[str] = Field(default_factory=list)
    message: str


class IngestionCollectResponse(BaseModel):
    sourceName: str
    sourceUrl: str
    fetchedCount: int
    insertedPendingCount: int
    skippedDuplicatesCount: int
    pendingItems: List[Opportunity] = Field(default_factory=list)

import re
from typing import Iterable, List, Set, Tuple

# Curated synonym groups: every term in a group maps to the same canonical concept
SYNONYM_GROUPS: List[Set[str]] = [
    {"ml", "machine learning", "ml engineering", "machine-learning"},
    {"ai", "artificial intelligence", "ai/ml", "gen ai", "genai", "generative ai"},
    {"dl", "deep learning", "neural networks"},
    {"nlp", "natural language processing", "computational linguistics", "text mining"},
    {"cv", "computer vision", "image processing", "vision"},
    {"ds", "data science", "data scientist", "data"},
    {"da", "data analytics", "analytics", "data analysis"},
    {"py", "python", "python3"},
    {"js", "javascript", "ecmascript"},
    {"ts", "typescript"},
    {"react", "reactjs", "react.js"},
    {"node", "nodejs", "node.js"},
    {"sql", "mysql", "postgresql", "postgres", "sqlite", "rdbms"},
    {"k8s", "kubernetes"},
    {"docker", "containers", "containerization"},
    {"aws", "aws cloud", "amazon web services"},
    {"gcp", "google cloud", "google cloud platform"},
    {"azure", "microsoft azure"},
    {"stats", "statistics", "statistical modeling", "probability"},
    {"algo", "algos", "algorithm", "algorithms", "dsa", "data structures"},
    {"fea", "finite element analysis", "finite element"},
    {"cad", "computer aided design", "computer-aided design", "solidworks", "autocad"},
    {"ros", "ros2", "ros 2", "robot operating system"},
    {"quant", "quantitative research", "quantitative finance", "quantitative trading"},
    {"fintech", "financial technology", "financial systems"},
    {"financial modeling", "fin modeling", "finance modeling"},
    {"cyber", "cybersecurity", "cyber security", "infosec", "information security", "security"},
    {"iot", "iot protocols", "internet of things", "embedded iot"},
    {"devops", "sre", "site reliability", "ci/cd", "cloud infrastructure"},
    {"web", "web development", "frontend", "full stack", "fullstack", "apps"},
    {"backend", "api", "microservices", "distributed systems"},
    {"research", "research writing", "academic research"},
    {"open source", "opensource", "oss"},
    {"cpp", "c++"},
    {"pytorch", "torch"},
    {"tensorflow", "tf"},
    {"scikit-learn", "sklearn", "scikit learn"},
    {"ui/ux", "ui", "ux", "design", "product design"},
    {"linux", "linux kernel", "unix"},
    {"blockchain", "solidity", "web3", "smart contracts"},
]

# Build lookup dictionary: normalized term -> canonical group id & canonical label
_TERM_TO_CANONICAL: dict[str, str] = {}
_CANONICAL_TO_TERMS: dict[str, Set[str]] = {}

for idx, group in enumerate(SYNONYM_GROUPS):
    # Prefer the longest descriptive label or first standard term as canonical key
    canonical = sorted(group, key=lambda x: (-len(x), x))[0]
    _CANONICAL_TO_TERMS[canonical] = set(group)
    for term in group:
        _TERM_TO_CANONICAL[term.lower().strip()] = canonical


def normalize_text(text: str) -> str:
    """Lowercase and normalize whitespace and punctuation while keeping C++ / C#."""
    if not text:
        return ""
    cleaned = text.lower().strip()
    cleaned = cleaned.replace("c++", "cpp").replace("c#", "csharp")
    cleaned = re.sub(r"[/_,|]+", " ", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return cleaned


def _simple_stem(word: str) -> str:
    """Lightweight plural/suffix normalization without external corpus downloads."""
    if len(word) <= 3:
        return word
    if word.endswith("ies") and len(word) > 4:
        return word[:-3] + "y"
    if word.endswith("s") and not word.endswith("ss") and not word.endswith("us"):
        return word[:-1]
    return word


def canonicalize_term(term: str) -> str:
    """Map a skill or interest term to its canonical NLP concept if known."""
    norm = normalize_text(term)
    if not norm:
        return ""
    if norm in _TERM_TO_CANONICAL:
        return _TERM_TO_CANONICAL[norm]
    stemmed = " ".join(_simple_stem(w) for w in norm.split())
    if stemmed in _TERM_TO_CANONICAL:
        return _TERM_TO_CANONICAL[stemmed]
    return norm


def _is_acronym_of(short_term: str, long_term: str) -> bool:
    """Check if short_term (e.g. 'ml') is an acronym of long_term ('machine learning')."""
    s = re.sub(r"[^a-z0-9]", "", short_term.lower())
    words = [w for w in re.split(r"[\s\-_]+", long_term.lower()) if w]
    if len(s) < 2 or len(s) > 6 or len(words) < 2:
        return False
    initials = "".join(w[0] for w in words if w[0].isalnum())
    return s == initials


def terms_match(term_a: str, term_b: str) -> bool:
    """
    Determine whether two skill/interest/branch terms are semantically related.
    Handles exact match, curated synonyms ('ML' <-> 'Machine Learning'),
    acronym expansion, substring containment, and stemmed token overlap.
    """
    norm_a = normalize_text(term_a)
    norm_b = normalize_text(term_b)
    if not norm_a or not norm_b:
        return False

    if norm_a == norm_b:
        return True

    # 1. Synonym canonical group match
    canon_a = canonicalize_term(norm_a)
    canon_b = canonicalize_term(norm_b)
    if canon_a == canon_b:
        return True

    # 2. Acronym check (e.g., "ML" vs "Machine Learning", "NLP" vs "Natural Language Processing")
    if _is_acronym_of(norm_a, norm_b) or _is_acronym_of(norm_b, norm_a):
        return True

    # 3. Direct substring containment for multi-char tokens (avoid matching "c" in "css")
    if len(norm_a) >= 3 and len(norm_b) >= 3:
        if norm_a in norm_b or norm_b in norm_a:
            return True

    # 4. Stemmed multi-word token overlap (e.g. "Distributed Systems" vs "Distributed System")
    tokens_a = {_simple_stem(w) for w in norm_a.split() if len(w) > 1}
    tokens_b = {_simple_stem(w) for w in norm_b.split() if len(w) > 1}
    if tokens_a and tokens_b:
        if tokens_a == tokens_b:
            return True
        if len(tokens_a) >= 2 and len(tokens_b) >= 2:
            overlap = len(tokens_a & tokens_b) / min(len(tokens_a), len(tokens_b))
            if overlap >= 0.75:
                return True

    return False


def canonicalize_terms_for_ml(terms: Iterable[str]) -> str:
    """
    Convert a list of student/opportunity terms into a ';'-delimited string
    of single canonical concepts so make_features() preserves exact feature counts
    while matching related terms (e.g. 'ML' and 'Machine Learning' -> same canonical token).
    """
    canonical_set: Set[str] = set()
    for t in terms or []:
        canon = canonicalize_term(t)
        if canon:
            canonical_set.add(canon)
    return ";".join(sorted(canonical_set))


def match_skill_lists(
    student_skills: List[str], required_skills: List[str]
) -> Tuple[List[str], List[str]]:
    """Return (matched_skills, missing_skills) preserving original required skill labels."""
    matched: List[str] = []
    missing: List[str] = []
    for req in required_skills or []:
        if any(terms_match(s, req) for s in (student_skills or [])):
            matched.append(req)
        else:
            missing.append(req)
    return matched, missing

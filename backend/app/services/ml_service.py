from pathlib import Path
from typing import Any, List, Tuple

import joblib
import pandas as pd

from app.config import settings
from app.services.nlp_service import canonicalize_terms_for_ml


# Copied verbatim from ml model/PRERNA_train_model.ipynb
def items(t): return {x.strip().lower() for x in str(t).split(";") if x.strip()}


def make_features(df):
    out = []
    for r in df.itertuples():
        have, need = items(r.student_skills), items(r.opp_skills)
        likes, topics = items(r.student_interests), items(r.opp_topics)
        out.append({"skills_matched": len(have & need),
                    "skill_fraction": len(have & need) / max(len(need),1),
                    "topics_matched": len(likes & topics),
                    "topic_fraction": len(likes & topics) / max(len(topics),1),
                    "skills_missing": len(need - have)})
    return pd.DataFrame(out)


class MLModelService:
    """Loads prerna_model.pkl once at startup and serves probability predictions."""

    def __init__(self) -> None:
        self._model: Any = None
        self.model_path: Path = Path(settings.ML_MODEL_PATH)

    def load_once(self) -> None:
        if self._model is None:
            if not self.model_path.exists():
                raise FileNotFoundError(f"ML model file not found at {self.model_path}")
            self._model = joblib.load(self.model_path)

    @property
    def is_loaded(self) -> bool:
        return self._model is not None

    def predict_batch(
        self,
        student_skills: List[str],
        student_interests: List[str],
        opportunities_inputs: List[Tuple[List[str], List[str]]],
    ) -> List[float]:
        """
        Compute ML match probabilities [0.0, 1.0] for a student against N opportunities.
        Uses NLP canonicalization before passing ';'-delimited strings into make_features().
        """
        self.load_once()
        if not opportunities_inputs:
            return []

        s_skills_str = canonicalize_terms_for_ml(student_skills)
        s_interests_str = canonicalize_terms_for_ml(student_interests)

        rows = []
        for opp_skills, opp_interests in opportunities_inputs:
            rows.append(
                {
                    "student_skills": s_skills_str,
                    "student_interests": s_interests_str,
                    "opp_skills": canonicalize_terms_for_ml(opp_skills),
                    "opp_topics": canonicalize_terms_for_ml(opp_interests),
                }
            )

        df = pd.DataFrame(rows)
        features = make_features(df)
        probs = self._model.predict_proba(features)[:, 1]
        return [float(p) for p in probs]

    def predict_single(
        self,
        student_skills: List[str],
        student_interests: List[str],
        opp_skills: List[str],
        opp_interests: List[str],
    ) -> float:
        probs = self.predict_batch(
            student_skills,
            student_interests,
            [(opp_skills, opp_interests)],
        )
        return probs[0] if probs else 0.0


ml_service = MLModelService()

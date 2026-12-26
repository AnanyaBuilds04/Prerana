from typing import List
from fastapi import APIRouter, HTTPException

from app.database import db
from app.schemas import IngestionCollectResponse, Opportunity
from app.services.collector_service import collect_from_remotive_api

router = APIRouter(prefix="/api/ingestion", tags=["Opportunity Collection & Approval"])


@router.post("/collect", response_model=IngestionCollectResponse)
async def collect_opportunities() -> IngestionCollectResponse:
    """
    Fetch opportunities from the permitted Remotive Public API, deduplicate,
    preserve source links, and store new items with approval_status='pending'.
    """
    return await collect_from_remotive_api()


@router.get("/pending", response_model=List[Opportunity])
def list_pending_opportunities() -> List[Opportunity]:
    """List collected opportunities held for human approval."""
    return db.list_opportunities(approval_status="pending")


@router.post("/{opportunity_id}/approve", response_model=Opportunity)
def approve_opportunity(opportunity_id: str) -> Opportunity:
    """Approve a pending opportunity so it appears in the public student feed."""
    opp = db.update_opportunity_approval(opportunity_id, "approved")
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")
    return opp


@router.post("/{opportunity_id}/reject", response_model=Opportunity)
def reject_opportunity(opportunity_id: str) -> Opportunity:
    """Reject a pending opportunity so it stays hidden from the feed."""
    opp = db.update_opportunity_approval(opportunity_id, "rejected")
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")
    return opp

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import datetime, timezone

from models.database import get_db
from models.auction import Bid, Item, ItemStatus, User
from utils.auth import get_current_user

router = APIRouter()


class BidCreate(BaseModel):
    item_id: int
    amount: float


class BidOut(BaseModel):
    id: int
    amount: float
    item_id: int
    bidder_id: int
    created_at: datetime

    class Config:
        from_attributes = True


@router.post("/", response_model=BidOut)
def place_bid(
    payload: BidCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    item = db.query(Item).filter(Item.id == payload.item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    if item.status != ItemStatus.active:
        raise HTTPException(status_code=400, detail="Auction is not active")
    if item.ends_at.replace(tzinfo=timezone.utc) < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Auction has ended")
    if payload.amount <= item.current_price:
        raise HTTPException(
            status_code=400,
            detail=f"Bid must exceed current price of ${item.current_price:.2f}",
        )
    if item.seller_id == current_user.id:
        raise HTTPException(status_code=400, detail="Sellers cannot bid on their own items")

    bid = Bid(amount=payload.amount, item_id=item.id, bidder_id=current_user.id)
    item.current_price = payload.amount
    db.add(bid)
    db.commit()
    db.refresh(bid)
    return bid


@router.get("/item/{item_id}")
def get_bids_for_item(item_id: int, db: Session = Depends(get_db)):
    item = db.query(Item).filter(Item.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    return [
        {"id": b.id, "amount": b.amount, "bidder": b.bidder.username, "created_at": b.created_at}
        for b in item.bids
    ]

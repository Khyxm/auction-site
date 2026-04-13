from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List

from models.database import get_db
from models.auction import Item, ItemStatus, User
from utils.auth import get_current_user

router = APIRouter()


class ItemCreate(BaseModel):
    title: str
    description: Optional[str] = None
    category: str
    condition: str
    starting_price: float
    reserve_price: Optional[float] = None
    image_url: Optional[str] = None
    ends_at: datetime


class ItemOut(BaseModel):
    id: int
    title: str
    description: Optional[str]
    category: str
    condition: str
    starting_price: float
    current_price: float
    reserve_price: Optional[float]
    image_url: Optional[str]
    status: str
    ends_at: datetime
    created_at: datetime
    seller_id: int
    bid_count: int

    class Config:
        from_attributes = True


@router.get("/", response_model=List[ItemOut])
def list_items(
    category: Optional[str] = None,
    status: Optional[str] = "active",
    db: Session = Depends(get_db),
):
    query = db.query(Item)
    if status:
        query = query.filter(Item.status == status)
    if category:
        query = query.filter(Item.category == category)
    items = query.order_by(Item.ends_at.asc()).all()
    return [
        {**item.__dict__, "bid_count": len(item.bids)}
        for item in items
    ]


@router.get("/{item_id}", response_model=ItemOut)
def get_item(item_id: int, db: Session = Depends(get_db)):
    item = db.query(Item).filter(Item.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    return {**item.__dict__, "bid_count": len(item.bids)}


@router.post("/", status_code=status.HTTP_201_CREATED, response_model=ItemOut)
def create_item(
    payload: ItemCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not current_user.is_seller:
        raise HTTPException(status_code=403, detail="Only sellers can create listings")
    item = Item(
        **payload.model_dump(),
        current_price=payload.starting_price,
        seller_id=current_user.id,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return {**item.__dict__, "bid_count": 0}


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_item(
    item_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    item = db.query(Item).filter(Item.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    if item.seller_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not your listing")
    item.status = ItemStatus.cancelled
    db.commit()

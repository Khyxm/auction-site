from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import sys
import os

sys.path.append(os.path.join(os.path.dirname(__file__), "../../ml"))

from models.database import get_db
from models.auction import Item
from predict import predict_final_price

router = APIRouter()


@router.get("/{item_id}")
def get_prediction(item_id: int, db: Session = Depends(get_db)):
    item = db.query(Item).filter(Item.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")

    bid_count = len(item.bids)
    features = {
        "category": item.category,
        "condition": item.condition,
        "starting_price": item.starting_price,
        "current_price": item.current_price,
        "bid_count": bid_count,
    }

    try:
        prediction = predict_final_price(features)
        confidence = min(0.95, 0.60 + (bid_count * 0.03))
        return {
            "item_id": item_id,
            "predicted_final_price": round(prediction, 2),
            "confidence": round(confidence, 2),
            "current_price": item.current_price,
            "is_undervalued": prediction > item.current_price * 1.15,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")

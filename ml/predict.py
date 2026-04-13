"""
predict.py — Load trained model and run inference.

Usage:
    python predict.py       # runs example predictions
"""

import pickle
import os
import numpy as np

MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.pkl")
ENCODERS_PATH = os.path.join(os.path.dirname(__file__), "encoders.pkl")

_model = None
_encoders = None


def _load():
    global _model, _encoders
    if _model is None:
        if not os.path.exists(MODEL_PATH):
            raise FileNotFoundError(
                "Model not found. Run `python ml/train.py` first."
            )
        with open(MODEL_PATH, "rb") as f:
            _model = pickle.load(f)
        with open(ENCODERS_PATH, "rb") as f:
            _encoders = pickle.load(f)


def predict_final_price(features: dict) -> float:
    """
    Predict the final auction price for an item.

    Args:
        features: dict with keys:
            - category (str)
            - condition (str)
            - starting_price (float)
            - current_price (float)  [used as context, not directly]
            - bid_count (int)

    Returns:
        Predicted final price as float.
    """
    _load()

    cat_enc = _encoders["category"].transform([features["category"]])[0]
    cond_enc = _encoders["condition"].transform([features["condition"]])[0]

    X = np.array([[cat_enc, cond_enc, features["starting_price"], features["bid_count"]]])
    return float(_model.predict(X)[0])


if __name__ == "__main__":
    # Example predictions
    examples = [
        {"category": "Electronics", "condition": "New", "starting_price": 200, "current_price": 250, "bid_count": 12},
        {"category": "Collectibles", "condition": "Good", "starting_price": 50, "current_price": 75, "bid_count": 5},
        {"category": "Art", "condition": "Like New", "starting_price": 500, "current_price": 800, "bid_count": 20},
    ]

    print("Example Predictions\n" + "-" * 40)
    for ex in examples:
        try:
            price = predict_final_price(ex)
            print(f"{ex['category']} ({ex['condition']}) | Start: ${ex['starting_price']} | Predicted Final: ${price:.2f}")
        except FileNotFoundError as e:
            print(f"Error: {e}")
            break

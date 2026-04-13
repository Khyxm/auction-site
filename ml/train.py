"""
train.py — Train the predictive bidding model.

Usage:
    python train.py

Output:
    Saves trained model to ml/model.pkl
    Prints evaluation metrics
"""

import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import mean_absolute_error, r2_score
import pickle
import os

SEED = 42
MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.pkl")
ENCODERS_PATH = os.path.join(os.path.dirname(__file__), "encoders.pkl")

CATEGORIES = ["Electronics", "Collectibles", "Fashion", "Home & Garden", "Sports", "Art", "Jewelry"]
CONDITIONS = ["New", "Like New", "Good", "Fair", "Poor"]


def generate_sample_data(n: int = 5000) -> pd.DataFrame:
    """Generate synthetic auction data for training."""
    np.random.seed(SEED)

    category = np.random.choice(CATEGORIES, n)
    condition = np.random.choice(CONDITIONS, n)
    starting_price = np.random.exponential(scale=80, size=n).clip(5, 2000)
    bid_count = np.random.poisson(lam=8, size=n).clip(0, 60)

    # Base multiplier per category
    cat_mult = {
        "Electronics": 1.4, "Collectibles": 1.8, "Fashion": 1.2,
        "Home & Garden": 1.1, "Sports": 1.3, "Art": 2.0, "Jewelry": 2.2,
    }
    cond_mult = {"New": 1.3, "Like New": 1.15, "Good": 1.0, "Fair": 0.85, "Poor": 0.65}

    final_price = (
        starting_price
        * np.array([cat_mult[c] for c in category])
        * np.array([cond_mult[c] for c in condition])
        * (1 + bid_count * 0.04)
        * np.random.normal(1.0, 0.1, n)
    ).clip(1)

    return pd.DataFrame({
        "category": category,
        "condition": condition,
        "starting_price": starting_price,
        "bid_count": bid_count,
        "final_price": final_price,
    })


def train():
    print("Generating training data...")
    df = generate_sample_data(5000)

    # Encode categoricals
    le_cat = LabelEncoder().fit(CATEGORIES)
    le_cond = LabelEncoder().fit(CONDITIONS)

    df["category_enc"] = le_cat.transform(df["category"])
    df["condition_enc"] = le_cond.transform(df["condition"])

    features = ["category_enc", "condition_enc", "starting_price", "bid_count"]
    X = df[features]
    y = df["final_price"]

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=SEED)

    print("Training Random Forest model...")
    model = RandomForestRegressor(
        n_estimators=200,
        max_depth=12,
        min_samples_leaf=5,
        random_state=SEED,
        n_jobs=-1,
    )
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    mae = mean_absolute_error(y_test, y_pred)
    r2 = r2_score(y_test, y_pred)
    within_10pct = np.mean(np.abs(y_pred - y_test) / y_test < 0.10) * 100

    print(f"\nModel Performance:")
    print(f"  MAE:               ${mae:.2f}")
    print(f"  R²:                {r2:.3f}")
    print(f"  Within 10% acc:    {within_10pct:.1f}%")

    # Save model and encoders
    with open(MODEL_PATH, "wb") as f:
        pickle.dump(model, f)
    with open(ENCODERS_PATH, "wb") as f:
        pickle.dump({"category": le_cat, "condition": le_cond}, f)

    print(f"\nModel saved to {MODEL_PATH}")
    print(f"Encoders saved to {ENCODERS_PATH}")
    return model


if __name__ == "__main__":
    train()

import os

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingClassifier

from config import MODEL_PATH

FEATURE_COLUMNS = [
    "follower_growth_30d",
    "follower_growth_7d",
    "spotify_listener_velocity",
    "engagement_quality",
    "cross_platform_score",
    "shazam_velocity",
    "country_spread",
    "spotify_popularity",
    "total_reach",
    "momentum_score",
]


def generate_training_data(features_df):
    rng = np.random.RandomState(42)
    n_samples = 1000
    n_positive = 300
    n_negative = 700

    rows = []

    # Positive examples (breakout)
    for _ in range(n_positive):
        rows.append({
            "follower_growth_30d": rng.uniform(20, 80) + rng.normal(0, 5),
            "follower_growth_7d": rng.uniform(5, 25) + rng.normal(0, 2),
            "spotify_listener_velocity": rng.uniform(10, 50) + rng.normal(0, 5),
            "engagement_quality": rng.uniform(50, 100) + rng.normal(0, 5),
            "cross_platform_score": rng.uniform(60, 100) + rng.normal(0, 5),
            "shazam_velocity": rng.uniform(10, 60) + rng.normal(0, 5),
            "country_spread": rng.randint(15, 45),
            "spotify_popularity": rng.uniform(50, 95),
            "total_reach": rng.uniform(5.5, 7.5),
            "momentum_score": rng.uniform(65, 100) + rng.normal(0, 3),
            "label": 1,
        })

    # Negative examples (no breakout)
    for _ in range(n_negative):
        rows.append({
            "follower_growth_30d": rng.uniform(-5, 5) + rng.normal(0, 3),
            "follower_growth_7d": rng.uniform(-2, 3) + rng.normal(0, 1),
            "spotify_listener_velocity": rng.uniform(-10, 10) + rng.normal(0, 3),
            "engagement_quality": rng.uniform(10, 60) + rng.normal(0, 5),
            "cross_platform_score": rng.uniform(0, 60) + rng.normal(0, 5),
            "shazam_velocity": rng.uniform(-10, 15) + rng.normal(0, 3),
            "country_spread": rng.randint(1, 15),
            "spotify_popularity": rng.uniform(5, 50),
            "total_reach": rng.uniform(3.0, 6.0),
            "momentum_score": rng.uniform(0, 45) + rng.normal(0, 3),
            "label": 0,
        })

    df = pd.DataFrame(rows)

    # Clamp values to reasonable ranges
    for col in FEATURE_COLUMNS:
        if col in df.columns:
            df[col] = df[col].clip(lower=0)

    return df


def train_model(features_df):
    training_data = generate_training_data(features_df)

    X = training_data[FEATURE_COLUMNS].values
    y = training_data["label"].values

    model = GradientBoostingClassifier(
        n_estimators=100,
        max_depth=4,
        learning_rate=0.1,
        random_state=42,
    )
    model.fit(X, y)

    os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)
    joblib.dump(model, MODEL_PATH)
    return model


def load_or_train_model(features_df):
    if os.path.exists(MODEL_PATH):
        return joblib.load(MODEL_PATH)
    return train_model(features_df)


def predict_breakout_probability(model, features_df):
    X = features_df[FEATURE_COLUMNS].fillna(0).values
    probabilities = model.predict_proba(X)[:, 1]
    return pd.DataFrame({
        "entity_id": features_df["entity_id"].values,
        "breakout_probability": probabilities,
    })

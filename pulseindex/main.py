import os
import sqlite3
import sys

import pandas as pd

from config import DB_PATH


def get_db_connection():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.execute("PRAGMA journal_mode=WAL")
    return conn


def init_db(db):
    cursor = db.cursor()
    cursor.executescript("""
        CREATE TABLE IF NOT EXISTS entities (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            platform_id TEXT,
            entity_type TEXT,
            genre TEXT,
            country TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS metrics (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            entity_id INTEGER REFERENCES entities(id),
            collected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            spotify_monthly_listeners INTEGER,
            spotify_followers INTEGER,
            tiktok_followers INTEGER,
            tiktok_avg_views INTEGER,
            instagram_followers INTEGER,
            instagram_engagement_rate REAL,
            youtube_subscribers INTEGER,
            youtube_avg_views INTEGER,
            shazam_count INTEGER,
            country_count INTEGER
        );

        CREATE TABLE IF NOT EXISTS scores (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            entity_id INTEGER REFERENCES entities(id),
            scored_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            pulse_score REAL,
            delta REAL,
            momentum TEXT,
            breakout_probability REAL,
            action_window TEXT,
            top_signal TEXT
        );
    """)
    db.commit()


def run_pipeline():
    print("PulseIndex pipeline starting...")
    db = get_db_connection()
    init_db(db)

    print("Step 1/5: Collecting data...")
    from pipeline.collector import run_collection
    run_collection(db)

    print("Step 2/5: Cleaning data...")
    from pipeline.cleaner import clean_metrics, detect_bots
    metrics_df = pd.read_sql_query(
        "SELECT * FROM metrics ORDER BY entity_id, collected_at", db
    )
    metrics_df = clean_metrics(metrics_df)
    metrics_df = detect_bots(metrics_df)
    bot_count = metrics_df["bot_flag"].sum()
    if bot_count > 0:
        print(f"  Flagged {bot_count} suspicious data points.")

    print("Step 3/5: Engineering features...")
    from pipeline.features import engineer_features
    features = engineer_features(metrics_df)
    print(f"  Generated features for {len(features)} entities.")

    print("Step 4/5: Training / loading model...")
    from pipeline.model import load_or_train_model
    model = load_or_train_model(features)
    print("  Model ready.")

    print("Step 5/5: Generating Pulse Scores...")
    from pipeline.scorer import run_scoring
    run_scoring(db, model)

    print("Pipeline complete. Run dashboard.py to view results.")
    db.close()


if __name__ == "__main__":
    run_pipeline()

import pandas as pd

METRIC_COLUMNS = [
    "spotify_monthly_listeners", "spotify_followers",
    "tiktok_followers", "tiktok_avg_views",
    "instagram_followers", "instagram_engagement_rate",
    "youtube_subscribers", "youtube_avg_views",
    "shazam_count", "country_count",
]


def clean_metrics(df):
    df = df.copy()

    for col in METRIC_COLUMNS:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors="coerce").fillna(0)

    if "instagram_engagement_rate" in df.columns:
        df["instagram_engagement_rate"] = df["instagram_engagement_rate"].clip(upper=100)

    numeric_cols = [c for c in METRIC_COLUMNS if c in df.columns and c != "instagram_engagement_rate"]
    if numeric_cols:
        all_zero = (df[numeric_cols] == 0).all(axis=1)
        df = df[~all_zero].copy()

    if "collected_at" in df.columns:
        df["collected_date"] = pd.to_datetime(df["collected_at"]).dt.date

    return df.reset_index(drop=True)


def detect_bots(df):
    df = df.copy()
    df["bot_flag"] = False

    if "instagram_engagement_rate" in df.columns:
        df.loc[df["instagram_engagement_rate"] > 15, "bot_flag"] = True

    if "tiktok_followers" in df.columns and "tiktok_avg_views" in df.columns:
        mask = (df["tiktok_avg_views"] > 0) & (
            df["tiktok_followers"] > 500 * df["tiktok_avg_views"]
        )
        df.loc[mask, "bot_flag"] = True

    return df

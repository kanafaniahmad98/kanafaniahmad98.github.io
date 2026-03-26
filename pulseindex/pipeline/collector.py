import random
import sqlite3
from datetime import datetime, timedelta

import httpx

from config import has_spotify_credentials, SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET


def get_spotify_token(client_id, client_secret):
    response = httpx.post(
        "https://accounts.spotify.com/api/token",
        data={"grant_type": "client_credentials"},
        auth=(client_id, client_secret),
    )
    response.raise_for_status()
    return response.json()["access_token"]


def search_spotify_artist(token, artist_name):
    response = httpx.get(
        "https://api.spotify.com/v1/search",
        params={"q": artist_name, "type": "artist", "limit": 1},
        headers={"Authorization": f"Bearer {token}"},
    )
    response.raise_for_status()
    items = response.json()["artists"]["items"]
    if not items:
        return None
    artist = items[0]
    return {
        "spotify_id": artist["id"],
        "name": artist["name"],
        "followers": artist["followers"]["total"],
        "popularity": artist["popularity"],
        "genres": artist.get("genres", []),
    }


def get_artist_details(token, artist_id):
    response = httpx.get(
        f"https://api.spotify.com/v1/artists/{artist_id}",
        headers={"Authorization": f"Bearer {token}"},
    )
    response.raise_for_status()
    artist = response.json()
    return {
        "followers": artist["followers"]["total"],
        "popularity": artist["popularity"],
        "genres": artist.get("genres", []),
    }


DEMO_ENTITIES = [
    # Music artists
    {"name": "Ayasha Diallo", "entity_type": "artist", "genre": "Afrobeats", "country": "Nigeria", "profile": "breakout"},
    {"name": "Kofi Mensah", "entity_type": "artist", "genre": "Amapiano", "country": "South Africa", "profile": "breakout"},
    {"name": "Lena Adeyemi", "entity_type": "artist", "genre": "Afro-R&B", "country": "UK", "profile": "rising"},
    {"name": "Mateo Rios", "entity_type": "artist", "genre": "Latin Drill", "country": "Colombia", "profile": "rising"},
    {"name": "Zuri Okafor", "entity_type": "artist", "genre": "Afrobeats", "country": "Ghana", "profile": "steady"},
    {"name": "Nia Kamara", "entity_type": "artist", "genre": "Amapiano", "country": "South Africa", "profile": "steady"},
    {"name": "Tariq El-Amin", "entity_type": "artist", "genre": "Latin Drill", "country": "Morocco", "profile": "declining"},
    {"name": "Priya Venkatesh", "entity_type": "artist", "genre": "Afro-R&B", "country": "India", "profile": "early"},
    # Creators
    {"name": "Fatima Nkosi", "entity_type": "creator", "genre": "fitness", "country": "Kenya", "profile": "breakout"},
    {"name": "Renzo Aquino", "entity_type": "creator", "genre": "comedy", "country": "Philippines", "profile": "rising"},
    {"name": "Amina Toure", "entity_type": "creator", "genre": "lifestyle", "country": "Senegal", "profile": "steady"},
    {"name": "Dmitri Volkov", "entity_type": "creator", "genre": "fitness", "country": "Russia", "profile": "steady"},
    {"name": "Sakura Tanaka", "entity_type": "creator", "genre": "comedy", "country": "Japan", "profile": "declining"},
    {"name": "Isla Fernandez", "entity_type": "creator", "genre": "lifestyle", "country": "Mexico", "profile": "early"},
    # Athletes
    {"name": "Kwame Asante", "entity_type": "athlete", "genre": "football", "country": "Ghana", "profile": "breakout"},
    {"name": "Carlos Mendez", "entity_type": "athlete", "genre": "basketball", "country": "Argentina", "profile": "rising"},
    {"name": "Oluwaseun Bello", "entity_type": "athlete", "genre": "football", "country": "Nigeria", "profile": "steady"},
    {"name": "Jin Hao Chen", "entity_type": "athlete", "genre": "basketball", "country": "China", "profile": "early"},
    # Fashion
    {"name": "Yasmin Khalil", "entity_type": "creator", "genre": "fashion", "country": "Egypt", "profile": "rising"},
    {"name": "Sofia Lindgren", "entity_type": "creator", "genre": "fashion", "country": "Sweden", "profile": "steady"},
]

PROFILE_CONFIGS = {
    "breakout": {
        "base_spotify_listeners": 800000, "base_spotify_followers": 300000,
        "base_tiktok_followers": 2000000, "base_tiktok_avg_views": 500000,
        "base_instagram_followers": 1500000, "base_ig_engagement": 5.5,
        "base_youtube_subs": 800000, "base_youtube_avg_views": 300000,
        "base_shazam": 150000, "base_countries": 35,
        "weekly_growth": 0.08,
    },
    "rising": {
        "base_spotify_listeners": 350000, "base_spotify_followers": 120000,
        "base_tiktok_followers": 800000, "base_tiktok_avg_views": 200000,
        "base_instagram_followers": 600000, "base_ig_engagement": 4.2,
        "base_youtube_subs": 300000, "base_youtube_avg_views": 100000,
        "base_shazam": 60000, "base_countries": 18,
        "weekly_growth": 0.05,
    },
    "steady": {
        "base_spotify_listeners": 150000, "base_spotify_followers": 60000,
        "base_tiktok_followers": 300000, "base_tiktok_avg_views": 80000,
        "base_instagram_followers": 250000, "base_ig_engagement": 3.0,
        "base_youtube_subs": 100000, "base_youtube_avg_views": 40000,
        "base_shazam": 20000, "base_countries": 8,
        "weekly_growth": 0.01,
    },
    "declining": {
        "base_spotify_listeners": 200000, "base_spotify_followers": 90000,
        "base_tiktok_followers": 400000, "base_tiktok_avg_views": 50000,
        "base_instagram_followers": 350000, "base_ig_engagement": 1.8,
        "base_youtube_subs": 150000, "base_youtube_avg_views": 30000,
        "base_shazam": 25000, "base_countries": 10,
        "weekly_growth": -0.02,
    },
    "early": {
        "base_spotify_listeners": 20000, "base_spotify_followers": 5000,
        "base_tiktok_followers": 50000, "base_tiktok_avg_views": 15000,
        "base_instagram_followers": 30000, "base_ig_engagement": 6.0,
        "base_youtube_subs": 10000, "base_youtube_avg_views": 5000,
        "base_shazam": 3000, "base_countries": 3,
        "weekly_growth": 0.03,
    },
}


def _add_noise(value, pct=0.1):
    return max(0, int(value * (1 + random.uniform(-pct, pct))))


def _generate_weekly_metrics(profile, weeks=8):
    cfg = PROFILE_CONFIGS[profile]
    rows = []
    for week in range(weeks):
        growth_factor = (1 + cfg["weekly_growth"]) ** week
        noise = lambda v: _add_noise(v * growth_factor)
        rows.append({
            "spotify_monthly_listeners": noise(cfg["base_spotify_listeners"]),
            "spotify_followers": noise(cfg["base_spotify_followers"]),
            "tiktok_followers": noise(cfg["base_tiktok_followers"]),
            "tiktok_avg_views": noise(cfg["base_tiktok_avg_views"]),
            "instagram_followers": noise(cfg["base_instagram_followers"]),
            "instagram_engagement_rate": round(
                cfg["base_ig_engagement"] * (1 + random.uniform(-0.15, 0.15)), 2
            ),
            "youtube_subscribers": noise(cfg["base_youtube_subs"]),
            "youtube_avg_views": noise(cfg["base_youtube_avg_views"]),
            "shazam_count": noise(cfg["base_shazam"]),
            "country_count": max(1, cfg["base_countries"] + random.randint(-2, 3)),
            "week_offset": week,
        })
    return rows


def collect_demo_data():
    all_data = []
    for entity in DEMO_ENTITIES:
        weekly = _generate_weekly_metrics(entity["profile"])
        for row in weekly:
            all_data.append({**entity, **row})
    return all_data


def _seed_entities(db):
    cursor = db.cursor()
    cursor.execute("SELECT COUNT(*) FROM entities")
    if cursor.fetchone()[0] > 0:
        return
    for e in DEMO_ENTITIES:
        cursor.execute(
            "INSERT INTO entities (name, entity_type, genre, country) VALUES (?, ?, ?, ?)",
            (e["name"], e["entity_type"], e["genre"], e["country"]),
        )
    db.commit()


def _seed_metrics(db):
    cursor = db.cursor()
    cursor.execute("SELECT COUNT(*) FROM metrics")
    if cursor.fetchone()[0] > 0:
        return

    cursor.execute("SELECT id, name FROM entities")
    entity_map = {row[1]: row[0] for row in cursor.fetchall()}

    now = datetime.utcnow()
    demo_data = collect_demo_data()

    for row in demo_data:
        entity_id = entity_map.get(row["name"])
        if not entity_id:
            continue
        collected_at = now - timedelta(weeks=(7 - row["week_offset"]))
        cursor.execute(
            """INSERT INTO metrics (
                entity_id, collected_at,
                spotify_monthly_listeners, spotify_followers,
                tiktok_followers, tiktok_avg_views,
                instagram_followers, instagram_engagement_rate,
                youtube_subscribers, youtube_avg_views,
                shazam_count, country_count
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                entity_id, collected_at.isoformat(),
                row["spotify_monthly_listeners"], row["spotify_followers"],
                row["tiktok_followers"], row["tiktok_avg_views"],
                row["instagram_followers"], row["instagram_engagement_rate"],
                row["youtube_subscribers"], row["youtube_avg_views"],
                row["shazam_count"], row["country_count"],
            ),
        )
    db.commit()


def run_collection(db):
    _seed_entities(db)
    _seed_metrics(db)

    if has_spotify_credentials():
        try:
            token = get_spotify_token(SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET)
            cursor = db.cursor()
            cursor.execute("SELECT id, name FROM entities WHERE entity_type = 'artist'")
            for entity_id, name in cursor.fetchall():
                result = search_spotify_artist(token, name)
                if result:
                    now = datetime.utcnow().isoformat()
                    cursor.execute(
                        """INSERT INTO metrics (
                            entity_id, collected_at,
                            spotify_monthly_listeners, spotify_followers,
                            tiktok_followers, tiktok_avg_views,
                            instagram_followers, instagram_engagement_rate,
                            youtube_subscribers, youtube_avg_views,
                            shazam_count, country_count
                        ) VALUES (?, ?, ?, ?, 0, 0, 0, 0, 0, 0, 0, 0)""",
                        (entity_id, now, result.get("popularity", 0) * 10000, result["followers"]),
                    )
            db.commit()
        except Exception as e:
            print(f"  Spotify API error: {e}. Using demo data only.")

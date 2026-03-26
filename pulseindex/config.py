import os
from dotenv import load_dotenv

load_dotenv()

SPOTIFY_CLIENT_ID = os.getenv("SPOTIFY_CLIENT_ID", "")
SPOTIFY_CLIENT_SECRET = os.getenv("SPOTIFY_CLIENT_SECRET", "")
PIPELINE_SCHEDULE_HOURS = int(os.getenv("PIPELINE_SCHEDULE_HOURS", "24"))
DEMO_MODE = os.getenv("DEMO_MODE", "true").lower() == "true"

DB_PATH = os.path.join(os.path.dirname(__file__), "data", "pulseindex.db")
MODEL_PATH = os.path.join(os.path.dirname(__file__), "models", "pulse_model.pkl")


def has_spotify_credentials():
    return (
        SPOTIFY_CLIENT_ID
        and SPOTIFY_CLIENT_SECRET
        and SPOTIFY_CLIENT_ID != "your_spotify_client_id_here"
        and SPOTIFY_CLIENT_SECRET != "your_spotify_client_secret_here"
    )

import numpy as np
import pandas as pd


def engineer_features(metrics_df):
    features = []

    for entity_id, group in metrics_df.groupby("entity_id"):
        group = group.sort_values("collected_at").reset_index(drop=True)
        latest = group.iloc[-1]

        total_followers_now = (
            latest.get("spotify_followers", 0)
            + latest.get("tiktok_followers", 0)
            + latest.get("instagram_followers", 0)
            + latest.get("youtube_subscribers", 0)
        )

        # Growth calculations
        follower_growth_30d = 0.0
        follower_growth_7d = 0.0
        spotify_listener_velocity = 0.0
        shazam_velocity = 0.0

        if len(group) >= 2:
            earliest = group.iloc[0]
            total_followers_earliest = (
                earliest.get("spotify_followers", 0)
                + earliest.get("tiktok_followers", 0)
                + earliest.get("instagram_followers", 0)
                + earliest.get("youtube_subscribers", 0)
            )
            if total_followers_earliest > 0:
                follower_growth_30d = (
                    (total_followers_now - total_followers_earliest) / total_followers_earliest * 100
                )

            prev = group.iloc[-2]
            total_followers_prev = (
                prev.get("spotify_followers", 0)
                + prev.get("tiktok_followers", 0)
                + prev.get("instagram_followers", 0)
                + prev.get("youtube_subscribers", 0)
            )
            if total_followers_prev > 0:
                follower_growth_7d = (
                    (total_followers_now - total_followers_prev) / total_followers_prev * 100
                )

            prev_listeners = prev.get("spotify_monthly_listeners", 0)
            curr_listeners = latest.get("spotify_monthly_listeners", 0)
            if prev_listeners > 0:
                spotify_listener_velocity = (
                    (curr_listeners - prev_listeners) / prev_listeners * 100
                )

            prev_shazam = prev.get("shazam_count", 0)
            curr_shazam = latest.get("shazam_count", 0)
            if prev_shazam > 0:
                shazam_velocity = (curr_shazam - prev_shazam) / prev_shazam * 100

        # Engagement quality
        ig_engagement = latest.get("instagram_engagement_rate", 0)
        if 1 <= ig_engagement <= 8:
            engagement_quality = (ig_engagement / 8) * 100
        elif ig_engagement > 8:
            engagement_quality = max(0, 100 - (ig_engagement - 8) * 10)
        else:
            engagement_quality = ig_engagement * 12.5  # scale 0-1 range

        # Cross-platform score
        platforms_present = sum(
            1
            for val in [
                latest.get("spotify_followers", 0),
                latest.get("tiktok_followers", 0),
                latest.get("instagram_followers", 0),
                latest.get("youtube_subscribers", 0),
            ]
            if val > 1000
        )
        cross_platform_score = (platforms_present / 4) * 100

        country_spread = latest.get("country_count", 0)
        spotify_popularity = latest.get("spotify_popularity", 0)

        total_reach = np.log10(max(total_followers_now, 1))

        momentum_score = (
            follower_growth_30d * 0.4
            + engagement_quality * 0.3
            + cross_platform_score * 0.2
            + shazam_velocity * 0.1
        )
        # Normalise to 0-100
        momentum_score = max(0, min(100, momentum_score))

        features.append(
            {
                "entity_id": entity_id,
                "follower_growth_30d": round(follower_growth_30d, 2),
                "follower_growth_7d": round(follower_growth_7d, 2),
                "spotify_listener_velocity": round(spotify_listener_velocity, 2),
                "engagement_quality": round(engagement_quality, 2),
                "cross_platform_score": round(cross_platform_score, 2),
                "shazam_velocity": round(shazam_velocity, 2),
                "country_spread": country_spread,
                "spotify_popularity": spotify_popularity,
                "total_reach": round(total_reach, 4),
                "momentum_score": round(momentum_score, 2),
            }
        )

    return pd.DataFrame(features)

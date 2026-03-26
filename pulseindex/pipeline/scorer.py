import pandas as pd


def calculate_pulse_score(breakout_probability, features_row):
    score = breakout_probability * 100

    momentum = features_row.get("momentum_score", 0)
    if momentum > 70:
        score += 5
    elif momentum < 30:
        score -= 5

    engagement = features_row.get("engagement_quality", 0)
    if engagement > 70:
        score += 3

    score = max(0, min(100, score))
    return round(score)


def calculate_momentum_label(current_score, previous_score):
    delta = current_score - previous_score if previous_score is not None else 0
    if current_score >= 85 and delta >= 8:
        return "Breakout"
    if delta >= 4:
        return "Accelerating"
    if delta <= -4:
        return "Declining"
    return "Steady"


def calculate_action_window(score, delta):
    if score >= 85:
        return "Act now — window closing"
    if score >= 75 and delta > 0:
        return "Sign within 4–6 weeks"
    if score >= 65 and delta > 0:
        return "Sign within 2–3 months"
    if score >= 50:
        return "Monitor closely"
    return "Early stage — continue tracking"


def identify_top_signal(features_row):
    signals = []

    fg30 = features_row.get("follower_growth_30d", 0)
    if fg30 > 0:
        signals.append((fg30 / 50, f"Follower growth +{fg30:.1f}% over 30 days"))

    slv = features_row.get("spotify_listener_velocity", 0)
    if slv > 0:
        signals.append((slv / 30, f"Spotify listener velocity +{slv:.1f}% WoW"))

    eq = features_row.get("engagement_quality", 0)
    if eq > 0:
        signals.append((eq / 100, f"High engagement quality ({eq:.1f}%)"))

    cps = features_row.get("cross_platform_score", 0)
    platforms = int(cps / 25)
    if platforms > 0:
        signals.append((cps / 100, f"Cross-platform presence across {platforms} channels"))

    sv = features_row.get("shazam_velocity", 0)
    if sv > 0:
        signals.append((sv / 40, f"Shazam velocity +{sv:.1f}% WoW"))

    cs = features_row.get("country_spread", 0)
    if cs > 10:
        signals.append((cs / 40, f"Geographic spread across {cs} countries"))

    if not signals:
        return "Insufficient data for signal analysis"

    signals.sort(key=lambda x: x[0], reverse=True)
    return signals[0][1]


def run_scoring(db, model):
    from pipeline.features import engineer_features
    from pipeline.model import predict_breakout_probability

    cursor = db.cursor()

    metrics_df = pd.read_sql_query(
        "SELECT * FROM metrics ORDER BY entity_id, collected_at", db
    )

    if metrics_df.empty:
        print("  No metrics data to score.")
        return

    features_df = engineer_features(metrics_df)

    if features_df.empty:
        print("  No features generated.")
        return

    predictions = predict_breakout_probability(model, features_df)

    features_merged = features_df.merge(predictions, on="entity_id")

    for _, row in features_merged.iterrows():
        entity_id = int(row["entity_id"])
        features_row = row.to_dict()

        pulse_score = calculate_pulse_score(row["breakout_probability"], features_row)

        # Get previous score
        cursor.execute(
            "SELECT pulse_score FROM scores WHERE entity_id = ? ORDER BY scored_at DESC LIMIT 1",
            (entity_id,),
        )
        prev = cursor.fetchone()
        previous_score = prev[0] if prev else None
        delta = round(pulse_score - previous_score, 1) if previous_score is not None else 0.0

        momentum = calculate_momentum_label(pulse_score, previous_score)
        action_window = calculate_action_window(pulse_score, delta)
        top_signal = identify_top_signal(features_row)

        cursor.execute(
            """INSERT INTO scores (entity_id, pulse_score, delta, momentum, breakout_probability, action_window, top_signal)
               VALUES (?, ?, ?, ?, ?, ?, ?)""",
            (entity_id, pulse_score, delta, momentum, round(row["breakout_probability"], 4), action_window, top_signal),
        )

    db.commit()
    print(f"  Scored {len(features_merged)} entities.")

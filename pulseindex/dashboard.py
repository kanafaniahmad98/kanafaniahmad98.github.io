import sqlite3

from flask import Flask, render_template

from config import DB_PATH

app = Flask(__name__)


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


@app.route("/")
def index():
    db = get_db()
    cursor = db.cursor()

    # Get latest score per entity, ranked by pulse_score desc
    scores = cursor.execute("""
        SELECT s.entity_id, e.name, e.entity_type, e.country, e.genre,
               s.pulse_score, s.delta, s.momentum, s.breakout_probability,
               s.action_window, s.top_signal, s.scored_at
        FROM scores s
        JOIN entities e ON e.id = s.entity_id
        WHERE s.id IN (
            SELECT MAX(id) FROM scores GROUP BY entity_id
        )
        ORDER BY s.pulse_score DESC
    """).fetchall()

    total_entities = len(scores)
    breakout_count = sum(1 for s in scores if s["momentum"] == "Breakout")
    accelerating_count = sum(1 for s in scores if s["momentum"] == "Accelerating")
    avg_score = round(sum(s["pulse_score"] for s in scores) / max(total_entities, 1))

    db.close()
    return render_template(
        "dashboard.html",
        scores=scores,
        total_entities=total_entities,
        breakout_count=breakout_count,
        accelerating_count=accelerating_count,
        avg_score=avg_score,
        entity=None,
    )


@app.route("/entity/<int:entity_id>")
def entity_detail(entity_id):
    db = get_db()
    cursor = db.cursor()

    entity = cursor.execute(
        "SELECT * FROM entities WHERE id = ?", (entity_id,)
    ).fetchone()

    if not entity:
        db.close()
        return "Entity not found", 404

    score_history = cursor.execute(
        "SELECT * FROM scores WHERE entity_id = ? ORDER BY scored_at DESC",
        (entity_id,),
    ).fetchall()

    metrics_history = cursor.execute(
        "SELECT * FROM metrics WHERE entity_id = ? ORDER BY collected_at DESC",
        (entity_id,),
    ).fetchall()

    db.close()
    return render_template(
        "dashboard.html",
        entity=entity,
        score_history=score_history,
        metrics_history=metrics_history,
        scores=None,
    )


if __name__ == "__main__":
    print("Starting PulseIndex dashboard at http://localhost:5000")
    app.run(debug=True, host="0.0.0.0", port=5000)

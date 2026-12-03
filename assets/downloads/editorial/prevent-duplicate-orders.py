import json
import sqlite3


db = sqlite3.connect(":memory:")
db.execute("""CREATE TABLE intents (
    intent TEXT PRIMARY KEY, client_id TEXT UNIQUE, state TEXT NOT NULL
)""")
venue = {}  # Simulated exchange fills, keyed by client order ID.
key, client_id = "acct1:BTC/USD:buy:1042", "paper-1042"
rows = []


def record(step):
    state, = db.execute("SELECT state FROM intents WHERE intent=?", (key,)).fetchone()
    rows.append([step, state, len(venue), sum(venue.values())])


with db:
    db.execute("INSERT INTO intents VALUES (?, ?, 'new')", (key, client_id))
record("Reserve")
with db:
    claimed = db.execute(
        "UPDATE intents SET state='submitting' WHERE intent=? AND state='new'", (key,)
    ).rowcount
assert claimed == 1
venue[client_id] = 1  # Filled; acknowledgement never reached this process.
with db:
    db.execute("UPDATE intents SET state='unknown' WHERE intent=?", (key,))
record("Timeout")

with db:
    claimed_again = db.execute(
        "UPDATE intents SET state='submitting' WHERE intent=? AND state='new'", (key,)
    ).rowcount
assert claimed_again == 0
record("Retry worker")

if venue.get(client_id) == 1:
    with db:
        db.execute("UPDATE intents SET state='filled' WHERE intent=?", (key,))
record("Reconcile fill")
assert rows[-1][1:] == ["filled", 1, 1]
print(json.dumps(rows))

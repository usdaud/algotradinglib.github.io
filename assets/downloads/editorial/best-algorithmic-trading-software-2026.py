import json


def outage(connect_ms, replay_ms, reconcile_ms, intervals_ms):
    ready_ms = connect_ms + replay_ms + reconcile_ms
    # A scheduled decision at the exact ready timestamp can run.
    missed = [max(0, (ready_ms - 1) // interval) for interval in intervals_ms]
    return ready_ms, missed


def run():
    scenarios = [
        ("A", 500, 1000, 1000),
        ("B", 500, 1000, 4000),
        ("C", 2500, 6000, 4000),
        ("D", 12000, 33000, 25000),
    ]
    rows = []
    for name, connect_ms, replay_ms, reconcile_ms in scenarios:
        ready_ms, missed = outage(connect_ms, replay_ms, reconcile_ms, (1000, 60000))
        rows.append([name, connect_ms / 1000, replay_ms / 1000, reconcile_ms / 1000,
                     *missed, ready_ms / 1000])

    assert rows[2][4:] == [12, 0, 12.5]
    assert rows[3][4:] == [69, 1, 70.0]
    assert outage(1000, 0, 0, (1000,))[1] == [0]
    return rows


if __name__ == "__main__":
    print(json.dumps(run()))

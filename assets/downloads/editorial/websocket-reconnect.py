import json


class Feed:
    def __init__(self):
        self.generation = 1
        self.phase = "ready"
        self.sequence = 105

    def handle(self, generation, event, sequence):
        if generation != self.generation:
            return False
        if event == "disconnect":
            self.generation += 1
            self.phase, self.sequence = "await_ack", None
        elif event == "ack" and self.phase == "await_ack":
            self.phase = "await_snapshot"
        elif event == "snapshot" and self.phase == "await_snapshot":
            self.phase, self.sequence = "ready", sequence
        elif event == "delta" and self.phase == "ready":
            if sequence <= self.sequence:
                return False
            if sequence != self.sequence + 1:
                self.phase, self.sequence = "await_snapshot", None
                return False
            self.sequence = sequence
        else:
            return False
        return True


feed = Feed()
trace = [
    (1, "disconnect", None), (1, "delta", 106), (2, "delta", 108),
    (2, "ack", None), (2, "snapshot", 110), (2, "delta", 111),
    (2, "delta", 113), (2, "delta", 114), (2, "snapshot", 115),
]
rows = []
for step, (generation, event, number) in enumerate(trace, 1):
    accepted = feed.handle(generation, event, number)
    rows.append([step, generation, event, number, int(accepted),
                 feed.phase, feed.sequence])

assert [row[4] for row in rows] == [1, 0, 0, 1, 1, 1, 0, 0, 1]
assert feed.sequence == 115 and feed.phase == "ready"
print(json.dumps(rows))

"""Separate feed delay, client queue time and sequence coverage."""

from math import ceil
import json

samples = [
    (1, 8, 2), (2, 12, 3), (3, 11, 2), (4, None, None),
    (5, 250, 37), (6, 14, 4), (7, 18, 2), (8, 20, 3),
]


def nearest_rank(values, fraction):
    ordered = sorted(values)
    return ordered[ceil(len(ordered) * fraction) - 1]


feed = [delay for _, delay, _ in samples if delay is not None]
queue = [delay for _, _, delay in samples if delay is not None]
assert (nearest_rank(feed, .5), nearest_rank(feed, .95)) == (14, 250)
assert nearest_rank(queue, .95) == 37
assert 100 * len(feed) / len(samples) == 87.5
print(json.dumps([list(sample) for sample in samples], indent=2))

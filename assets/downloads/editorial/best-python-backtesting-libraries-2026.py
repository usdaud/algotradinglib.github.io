import json
from array import array


MIB = 1024 ** 2
BYTES_PER_VALUE = array("d").itemsize
assert BYTES_PER_VALUE == 8


def bytes_for(bars, configs, arrays):
    return bars * configs * arrays * BYTES_PER_VALUE


def run():
    bars, arrays, budget_mib = 200_000, 3, 512
    budget_bytes = budget_mib * MIB
    rows = []
    for configs in (1, 16, 64, 128, 256):
        size = bytes_for(bars, configs, arrays)
        batch = min(configs, budget_bytes // bytes_for(bars, 1, arrays))
        rows.append([configs, bars, arrays, batch, round(size / MIB, 2)])

    sample = array("d", (0.0 for _ in range(100)))
    assert len(sample) * sample.itemsize == bytes_for(100, 1, 1)
    assert rows[2][3] == 64 and rows[3][3] == 111
    assert bytes_for(bars, 111, arrays) <= budget_bytes < bytes_for(bars, 112, arrays)
    return rows


if __name__ == "__main__":
    print(json.dumps(run()))

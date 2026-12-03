import json


def eligible(start, stop, horizon):
    return [bar for bar in range(start, stop) if bar + horizon < stop]


train, validation, test = 10, 4, 4
horizon, total = 2, 26
rows, test_blocks = [], []
for fold, start in enumerate(range(0, 9, test), 1):
    train_stop = start + train
    test_start = train_stop + validation
    stop = test_start + test
    assert stop <= total
    fit = eligible(start, train_stop, horizon)
    tune = eligible(train_stop, test_start, horizon)
    targets = eligible(test_start, stop, horizon)
    test_blocks.extend(range(test_start, stop))
    assert max(fit) + horizon < min(tune)
    assert max(tune) + horizon < test_start
    rows.append([fold, f"{start}..{train_stop - 1}", len(fit),
                 f"{train_stop}..{test_start - 1}", len(tune),
                 f"{test_start}..{stop - 1}", len(targets)])

assert [len(set(test_blocks)), len(test_blocks)] == [12, 12]
assert eligible(0, 10, 2)[-1] == 7
print(json.dumps(rows))

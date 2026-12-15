"""Paired, nested validation on a stratified sample. Reads training rows only."""
import argparse
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.ensemble import ExtraTreesClassifier, HistGradientBoostingClassifier, RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import balanced_accuracy_score, recall_score
from sklearn.model_selection import StratifiedKFold, train_test_split
from threadpoolctl import threadpool_limits

SEED = 42
CATEGORIES = ["spectral_type", "galaxy_population"]
COLUMNS = ["alpha", "delta", "u", "g", "r", "i", "z", "redshift"] + CATEGORIES


def encode(frame, train, valid):
    """Fit category vocabularies on this training partition only."""
    x, v = frame.iloc[train].copy(), frame.iloc[valid].copy()
    for col in CATEGORIES:
        categories = x[col].dropna().unique()
        for part in (x, v):
            part[col] = pd.Categorical(part[col], categories=categories).codes
    return x.to_numpy(dtype=float), v.to_numpy(dtype=float)


def hist():
    return HistGradientBoostingClassifier(max_iter=100, max_leaf_nodes=31, early_stopping=False,
                                          class_weight="balanced", random_state=SEED)


def predict_bases(frame, y, train, valid, factories):
    x, v = encode(frame, train, valid)
    return np.hstack([new().fit(x, y[train]).predict_proba(v) for new in factories])


def evaluate(frame, y, factories, outer=5, inner=3):
    split = StratifiedKFold(outer, shuffle=True, random_state=SEED)
    labels = np.unique(y)
    out = np.empty((len(y), 4), dtype=int)
    for fold, (train, valid) in enumerate(split.split(frame, y), 1):
        # Neither the inner features nor the combiner can use outer holdout labels.
        assert not np.intersect1d(train, valid).size
        nested = StratifiedKFold(inner, shuffle=True, random_state=SEED + fold)
        meta = np.full((len(train), len(factories) * len(labels)), np.nan)
        for base, holdout in nested.split(frame.iloc[train], y[train]):
            meta[holdout] = predict_bases(frame, y, train[base], train[holdout], factories)
        assert np.isfinite(meta).all()
        test = predict_bases(frame, y, train, valid, factories)
        lr = LogisticRegression(class_weight="balanced", max_iter=2000)
        lr.fit(np.log(meta.clip(min=1e-7)), y[train])
        out[valid, 3] = lr.predict(np.log(test.clip(min=1e-7)))
        out[valid, 2] = labels[test[:, :len(labels)].argmax(axis=1)]
        x, v = encode(frame, train, valid)
        z = COLUMNS.index("redshift")
        for j, columns in enumerate(([z], [k for k in range(len(COLUMNS)) if k != z])):
            out[valid, j] = hist().fit(x[:, columns], y[train]).predict(v[:, columns])
        print("fold", fold, " ".join(f"{balanced_accuracy_score(y[valid], p):.5f}"
                                      for p in out[valid].T), flush=True)
    return out


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--train", type=Path, default=Path(__file__).parent / "data/train.csv")
    parser.add_argument("--rows", type=int, default=30000)
    args = parser.parse_args()
    data = pd.read_csv(args.train, usecols=COLUMNS + ["class"])
    if args.rows < 100 or args.rows > len(data):
        parser.error("--rows must be between 100 and the training-set size")
    if args.rows < len(data):
        data, _ = train_test_split(data, train_size=args.rows, stratify=data["class"], random_state=SEED)
    classes, y = np.unique(data["class"], return_inverse=True)
    forests = dict(n_estimators=80, class_weight="balanced", random_state=SEED, n_jobs=2)
    factories = [hist, lambda: RandomForestClassifier(**forests), lambda: ExtraTreesClassifier(**forests)]
    names = ["redshift only (hist)", "no redshift (hist)", "all (hist)", "nested stack"]
    print(len(data), "rows. Recall order:", *classes, "counts:", np.bincount(y))
    print(" | ".join(names))
    with threadpool_limits(limits=2):
        predictions = evaluate(data[COLUMNS], y, factories)
    for name, pred in zip(names, predictions.T):
        print(name, f"{balanced_accuracy_score(y, pred):.5f}", recall_score(y, pred, average=None).round(5))
    single, stack = predictions[:, 2] == y, predictions[:, 3] == y
    print("Accuracy, single and stack:", single.mean(), stack.mean())
    print("Net additional errors:", int(single.sum() - stack.sum()))
    for i, label in enumerate(classes):
        print(label, "stack fixes", int(np.sum((y == i) & stack & ~single)),
              "new errors", int(np.sum((y == i) & ~stack & single)))


if __name__ == "__main__":
    main()

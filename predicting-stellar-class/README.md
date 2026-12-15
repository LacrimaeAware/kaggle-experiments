# Stellar classification

Predicting stars, galaxies and quasars in [Kaggle Playground Series S6E6](https://www.kaggle.com/competitions/playground-series-s6e6).

[View the study](https://lacrimaeaware.github.io/kaggle-experiments/stellar.html) · [Experiments](JOURNEY.md) · [Method and results](writeup.md)

In a nested comparison on 30,000 objects, a three-model stack improved balanced accuracy from 0.95099 to 0.95365 while making 375 more errors. The [class-by-class comparison](writeup.md#a-separate-nested-comparison) explains the trade-off. The original 577,347-row experiments used a different stack and reused folds across layers.

## Code

| File | Example |
|---|---|
| [nested_check.py](nested_check.py) | Paired model comparisons, recall and redshift ablations |
| [baseline.py](baseline.py) | LightGBM, stratified folds and out-of-fold predictions |
| [experiments6.py](experiments6.py) | Five-model stack and per-class threshold calibration |
| [eda.py](eda.py) | Class proportions, feature types and missing values |

<details>
<summary>Running the code</summary>

Use Python 3.13 and the packages in [requirements.txt](requirements.txt). Place the competition's `train.csv` and `test.csv` in `data/`.

```sh
python -m pip install -r requirements.txt
python nested_check.py
python eda.py
python baseline.py
python experiments6.py
```

The modelling scripts write `id,class` predictions under `results/`. `python baseline.py --limit 20000` runs a smaller setup example. The June comparison used all 577,347 training rows. The nested check reads only the training CSV and prints metrics without writing submissions.

</details>

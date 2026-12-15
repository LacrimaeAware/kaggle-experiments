# Stellar classification: method and results

## Task

Predict GALAXY, QSO (quasar) or STAR from sky coordinates, five photometric magnitudes, redshift and two categorical fields. Balanced accuracy is the mean recall across the three classes.

## Comparison

The June experiments used five stratified folds over 577,347 training rows, with seed 42. The stack built category codes from pooled training and test features. Although each row had an out-of-fold base prediction, some predictions used to train the combiner came from models trained with the evaluation fold’s labels. The scores from this procedure are exploratory.

The baseline used LightGBM with balanced class weights and native categorical features. Early screens tested colour indices, spectral features, PCA, nearest-neighbour features and probability thresholds. The final stack retained the ten raw features, with ordinal-encoded categoricals.

Five base models supplied out-of-fold log-probabilities: balanced and unbalanced LightGBM, XGBoost, CatBoost and HistGradientBoosting. A balanced logistic regression model combined these predictions. Per-class threshold calibration used disjoint out-of-fold rows.

## Results

All scores below are out-of-fold balanced accuracies from the June 8 experiments. Higher is better.

| Model | Score |
|---|---:|
| Original LightGBM | 0.9640 |
| Revised LightGBM | 0.96518 |
| Five-model stack | 0.96596 |
| Stack with threshold calibration | 0.96591 |

The revised single model supplied most of the gain. Combining models added a smaller improvement, and threshold calibration slightly reduced the score.

The baseline used its validation folds for early stopping. Each base model in the stack used one configuration.

## A separate nested comparison

A fixed stratified sample of 30,000 objects was evaluated twice with the same seed to check reproducibility. Each of five outer folds was kept out of all training. Three folds inside the remaining rows generated probabilities for a balanced logistic regression. The base models were histogram gradient boosting, a random forest and extremely randomized trees. All fits learned their own category vocabularies. The comparison uses a different sample and different models from the June run.

| Class | Rows | Recall, histogram boosting | Recall, stack | Corrected mistakes | New errors |
|---|---:|---:|---:|---:|---:|
| Galaxy | 19,615 | 0.95651 | 0.92914 | 0 | 537 |
| Quasar | 6,087 | 0.96369 | 0.96928 | 40 | 6 |
| Star | 4,298 | 0.93276 | 0.96254 | 128 | 0 |

The stack improved balanced accuracy from 0.95099 to 0.95365 while reducing ordinary accuracy from 0.95457 to 0.94207. It made 375 more mistakes. The larger galaxy class explains why the two metrics rank the classifiers differently.

Histogram boosting scored 0.84547 with redshift alone, 0.85658 with redshift omitted and 0.95099 with all ten features. Each model was retrained on the same outer partitions. The data come from one competition and the repeated run used identical splits.

[Reproduce the comparison](nested_check.py) with Python 3.13, NumPy 2.4.2, pandas 3.0.3 and scikit-learn 1.9.0, the versions used here.

## Data

The [competition](https://www.kaggle.com/competitions/playground-series-s6e6) supplied 577,347 training rows and 247,435 test rows. The training class proportions were about 65% galaxy, 20% quasar and 14% star. Balanced accuracy prevents the largest class from dominating the metric.

[Experiment sequence](JOURNEY.md) · [Component scores and stacking setup](experiments/06_stacked_ensemble/stacked_ensemble.md) · [Code](README.md#code)

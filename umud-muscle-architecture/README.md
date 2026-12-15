# Muscle measurements from ultrasound

Experiments in segmentation, ruler recovery and geometric measurement for the [UMUD competition](https://www.kaggle.com/competitions/umud-challenge-muscle-architecture-in-ultrasound-data).

[View the study](https://lacrimaeaware.github.io/kaggle-experiments/ultrasound.html) · [Experiment sequence](JOURNEY.md) · [Measurement definitions](competition_reference.md)

The task predicts pennation angle, fascicle length and muscle thickness from ultrasound images. Early experiments fitted lines to segmentation masks and read the image rulers. November experiments used a public pretrained-model ensemble, image texture and a robust angle-versus-depth fit.

The public score reached **0.30038 on November 9, 2026**, compared with 0.30108 for the public ensemble and 0.45615 for the July pipeline. Lower is better.

## A check on curvature

Two strands can have the same fitted direction and different endpoint angles. The [curvature check](benchmark_lab/check_curvature.py) draws one strand between two horizontal boundaries. It uses the parabola $x=90+720t$, $y=90+240t+4ht(1-t)$ with $0\le t\le1$ and midpoint offsets from $-45$ to $45$ pixels in steps of $15$. The exact endpoint slope is $(240-4h)/720$.

Reversing the sign of the bend rotates the shape by half a turn, preserving its principal direction. The two most curved masks both give a full-line angle of 18.50°, although their endpoint tangents are 30.26° and 4.76°. Refitting the rightmost quarter by horizontal position reduces mean absolute error from 7.31° to 1.79° over seven complete masks. When only the first 75% of each strand is drawn, those errors are 9.15° and 5.00°. This test isolates geometric error on clean synthetic masks. It does not evaluate the competition ensemble.

## Code

| Example | Technique |
|---|---|
| [metric.py](metric.py) | Tolerance-normalised error for the three measurements |
| [scale_ticks.py](scale_ticks.py), [subpixel_spacing.py](subpixel_spacing.py) | Ruler detection and pixel-to-millimetre conversion |
| [mask_geometry.py](mask_geometry.py) | Boundary and fascicle fits |
| [Synthetic geometry](benchmark_lab/generate_synthetic_geometry.py) | Generated bands and fibre fragments with known measurements |
| [segment_then_measure.py](segment_then_measure.py) | The earlier U-Net training and measurement pipeline |

<details>
<summary>Running the measurement examples</summary>

Use Python 3.13 and the packages in [requirements.txt](requirements.txt).

```sh
python -m pip install -r requirements.txt
python benchmark_lab/check_curvature.py
python benchmark_lab/generate_synthetic_geometry.py --n 2 --out-dir results/synthetic-geometry
```

The synthetic examples generate image masks, reference measurements and scores. The summary includes counts for all rows and for complete predictions. The overall error requires all three targets. The synthetic thickness reference is the mean vertical separation at three horizontal positions. It approximates perpendicular distance for nearly horizontal boundaries. The segmentation pipeline uses the competition images and trained weights; its settings are the `UMUD_*` variables at the top of the file. OCR is optional and uses easyocr.

</details>

[Method and model sources](../PROVENANCE.md#ultrasound-methods-and-models)

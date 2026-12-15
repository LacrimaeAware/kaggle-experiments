"""Idealized geometry check. No ultrasound or model weights are used."""
from math import atan, degrees
from statistics import mean

import cv2
import numpy as np

from score_labels import measure_light, pca_line


def trial(midpoint_offset, fraction):
    # One parabolic strand between horizontal boundaries. Positive y points down.
    t = np.linspace(0, fraction, 721)
    x = 90 + 720 * t
    y = 90 + 240 * t + 4 * midpoint_offset * t * (1 - t)
    mask = np.zeros((420, 900), np.uint8)
    boundaries = np.zeros_like(mask)
    for level in (90, 330):
        cv2.line(boundaries, (20, level), (880, level), 255, 5)
    points = np.rint(np.column_stack((x, y))).astype(np.int32)
    cv2.polylines(mask, [points], False, 255, 3)
    measured = measure_light(boundaries > 0, mask > 0)
    if not measured:
        raise ValueError("No angle returned")
    rows, cols = np.nonzero(mask)
    suffix = cols >= np.quantile(cols, .75)
    slope, _ = pca_line(rows[suffix], cols[suffix])
    actual = degrees(atan((240 - 4 * midpoint_offset) / 720))
    return actual, measured["pa_deg"], degrees(atan(slope))


def main():
    for visible in (1, .75):
        print(f"Visible fraction {visible:.0%}. Angles in degrees.")
        print("offset   tangent   full PCA   final quartile")
        rows = []
        for offset in (-45, -30, -15, 0, 15, 30, 45):
            result = trial(offset, visible)
            rows.append(result)
            print(f"{offset:>5}", " ".join(f"{x:>9.3f}" for x in result))
        print("Mean absolute errors:",
              *(round(mean(abs(row[j]-row[0]) for row in rows), 3) for j in (1, 2)))


if __name__ == "__main__":
    main()

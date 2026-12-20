"""Python 3.8+. Write cooling.csv next to this script."""
import csv
from math import exp
from pathlib import Path

CAPACITY = 120.0  # J/K
CONDUCTANCE = 2.0  # W/K
AMBIENT = 20.0  # deg C
INITIAL = 80.0  # deg C
END = 120  # seconds


def run(step):
    assert END % step == 0
    temperature = INITIAL
    for _ in range(END // step):
        temperature -= step * CONDUCTANCE * (temperature - AMBIENT) / CAPACITY
    exact = AMBIENT + (INITIAL - AMBIENT) * exp(-END * CONDUCTANCE / CAPACITY)
    return [step, round(temperature, 6), round(exact, 6), round(abs(temperature - exact), 6)]


if __name__ == "__main__":
    rows = [run(step) for step in (60, 30, 15, 5, 1)]
    with Path(__file__).with_name("cooling.csv").open("w", newline="", encoding="utf-8") as output:
        writer = csv.writer(output, lineterminator="\n")
        writer.writerow(["step_s", "euler_C", "exact_C", "abs_error_K"])
        writer.writerows(rows)
    for row in rows:
        print(*row)

import argparse
import csv
import json
from pathlib import Path
from typing import Dict, List, Optional


def read_rows(csv_path: Path) -> List[Dict[str, str]]:
    rows: List[Dict[str, str]] = []
    with csv_path.open(newline="", encoding="utf-8") as handle:
        reader = csv.reader(handle)
        headers = next(reader, None)
        if not headers:
            return rows

        for raw in reader:
            if not raw or all(cell.strip() == "" for cell in raw):
                continue

            values: List[str]
            if len(raw) == len(headers):
                values = raw
            elif "INDUSTRY" in headers and len(raw) > len(headers):
                industry_idx = headers.index("INDUSTRY")
                tail_count = len(headers) - industry_idx - 1
                pre = raw[:industry_idx]
                tail = raw[-tail_count:] if tail_count > 0 else []
                mid = raw[industry_idx : len(raw) - tail_count] if tail_count > 0 else raw[industry_idx:]
                industry = ",".join(token.strip() for token in mid if token is not None)
                values = pre + [industry] + tail
            else:
                padded = raw + [""] * (len(headers) - len(raw))
                values = padded[: len(headers)]

            row = {headers[i]: values[i] for i in range(len(headers))}
            row = {k: (v.strip() if isinstance(v, str) else v) for k, v in row.items()}
            rows.append(row)
    return rows


def to_float(value: str) -> float:
    try:
        return float(value)
    except (TypeError, ValueError):
        return 0.0


def _is_number(value: str) -> bool:
    try:
        float(value)
        return True
    except (TypeError, ValueError):
        return False


def clean_year(value: str) -> Optional[str]:
    if not _is_number(value):
        return None
    year = int(float(value))
    if 1900 <= year <= 2100:
        return str(year)
    return None


def build_payload(data_dir: Path) -> Dict:
    def load_investment_folder(folder: Path, value_column: str, value_field: str) -> Dict:
        if not folder.exists():
            raise FileNotFoundError(f"Expected investment CSVs inside {folder}")

        records: List[Dict[str, str]] = []

        for csv_path in sorted(folder.glob("*.csv")):
            for row in read_rows(csv_path):
                year = clean_year(row.get("Year"))
                if year is None:
                    continue

                value = to_float(row.get(value_column))
                record = {
                    "industry": (row.get("INDUSTRY") or csv_path.stem).strip(),
                    "country_code": (row.get("Country") or "").strip(),
                    "country_label": (row.get("Country_label") or row.get("Country") or "Unknown").strip(),
                    "stage": (row.get("STAGE") or "").strip(),
                    "year": int(year),
                    "value": value,
                    value_field: value,
                    "source_file": csv_path.name,
                }
                records.append(record)

        industries = sorted({row["industry"] for row in records})
        countries = sorted({row["country_label"] for row in records})
        years = sorted({row["year"] for row in records})

        return {
            "records": records,
            "industries": industries,
            "countries": countries,
            "years": [str(year) for year in years],
            "value": value_field,
        }

    counts_folder = data_dir / "number of investments"
    sums_folder = data_dir / "sum of investments"
    average_folder = data_dir / "average investment size"

    investment_counts = load_investment_folder(counts_folder, "Deals", "deals")
    investment_sums = load_investment_folder(sums_folder, "Sum_of_deals", "sum_of_deals")
    investment_average = load_investment_folder(average_folder, "Average_deal", "average_deal")

    return {
        "investment_counts": investment_counts,
        "investment_sums": investment_sums,
        "investment_average": investment_average,
        "metadata": {
            "source_dirs": {
                "counts": str(counts_folder),
                "sums": str(sums_folder),
                "average": str(average_folder),
            },
            "value_fields": {
                "counts": "deals",
                "sums": "sum_of_deals",
                "average": "average_deal",
            },
        },
    }


def main():
    parser = argparse.ArgumentParser(description="Process CSV files for the AI investment dashboard.")
    parser.add_argument(
        "--data-dir",
        default=str(Path(__file__).resolve().parents[1] / "data"),
        help="Path to the directory containing CSV files.",
    )

    args = parser.parse_args()
    data_dir = Path(args.data_dir).expanduser().resolve()

    payload = build_payload(data_dir)
    print(json.dumps(payload))


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""Create one private download record from confirmed booking details."""
import argparse
import hashlib
import json
import os
import secrets
from datetime import date, time
from pathlib import Path


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--private-directory", type=Path, required=True)
    parser.add_argument("--web-root", type=Path, required=True)
    parser.add_argument("--package", required=True,
                        choices=("solo", "duo-silvio", "duo-alex", "trio", "roy-black"))
    parser.add_argument("--venue", required=True)
    parser.add_argument("--date", type=date.fromisoformat, required=True)
    parser.add_argument("--start", type=time.fromisoformat, required=True)
    args = parser.parse_args()
    storage = args.private_directory.resolve(strict=True)
    web_root = args.web_root.resolve(strict=True)
    venue = args.venue.strip()
    if not storage.is_dir() or not web_root.is_dir() or storage.is_relative_to(web_root):
        parser.error("Use an existing private directory outside the web root.")
    if not venue or len(venue) > 200 or not venue.isprintable():
        parser.error("Venue must be a single printable line of up to 200 characters.")
    if args.start.tzinfo is not None or args.start.second or args.start.microsecond:
        parser.error("Use the local start time in HH:MM format.")
    if not (storage / "vorlagen" / (args.package + ".zip")).is_file():
        parser.error("The approved ZIP template is missing.")
    bookings = (storage / "buchungen").resolve()
    if not bookings.is_relative_to(storage):
        parser.error("The booking directory must stay inside the private directory.")
    bookings.mkdir(mode=0o700, exist_ok=True)
    token = secrets.token_hex(32)
    digest = hashlib.sha256(token.encode("ascii")).hexdigest()
    filename = bookings / (digest + ".json")
    record = {
        "paket": args.package, "ort": venue, "datum": args.date.isoformat(),
        "beginn": args.start.isoformat(timespec="minutes"),
    }
    fd = os.open(filename, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600)
    with os.fdopen(fd, "w", encoding="utf-8") as file:
        json.dump(record, file, ensure_ascii=False)
    print(token)


if __name__ == "__main__":
    main()

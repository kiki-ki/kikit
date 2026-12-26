import json
from dataclasses import asdict
from pathlib import Path

from notes.note import Note


def load(path: Path) -> list[Note]:
    if not path.exists():
        return []
    with path.open(encoding="utf-8") as file:
        return [Note(**item) for item in json.load(file)]


def save(path: Path, notes: list[Note]) -> None:
    with path.open("w", encoding="utf-8") as file:
        json.dump([asdict(note) for note in notes], file, ensure_ascii=False, indent=2)

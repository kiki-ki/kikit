import argparse
import os
import sys
from pathlib import Path

from notes.errors import NoteError
from notes.store import load


def main(arguments: list[str]) -> int:
    parser = argparse.ArgumentParser(prog="notes")
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("list")
    options = parser.parse_args(arguments)
    path = Path(os.environ.get("NOTES_DIR", ".")) / "notes.json"
    try:
        if options.command == "list":
            for note in load(path):
                print(f"{note.id} {note.title}")
    except NoteError as error:
        print(error, file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))

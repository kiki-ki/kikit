import tempfile
import unittest
from pathlib import Path

from notes.store import load


class LoadTest(unittest.TestCase):
    def test_empty(self):
        with tempfile.TemporaryDirectory() as directory:
            self.assertEqual(load(Path(directory) / "notes.json"), [])

from dataclasses import dataclass


@dataclass
class Note:
    id: int
    title: str
    body: str
    created: int

    def edit(self, title: str, body: str) -> None:
        self.title = title
        self.body = body

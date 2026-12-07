"""Provider-independent data owned by CineTrack."""

from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class Profile:
    """The initial local profile."""

    id: str
    name: str


@dataclass(frozen=True, slots=True)
class Library:
    """A consistent snapshot of local data."""

    revision: int
    default_profile: Profile

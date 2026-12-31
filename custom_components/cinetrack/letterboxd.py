"""Assisted Letterboxd diary import, without provider network access."""

import csv
import io
import re
from dataclasses import dataclass, replace
from datetime import UTC, date, datetime, time
from decimal import Decimal, DecimalException
from typing import Any
from urllib.parse import urlsplit
from uuid import uuid4
from zoneinfo import ZoneInfo

from .models import (
    ExternalIdentifier,
    Library,
    Media,
    MediaType,
    Viewing,
    validate_uuid,
)
from .storage import LibraryRepository, MutationResult

MAX_BYTES = 1_000_000
MAX_ROWS = 500


@dataclass(frozen=True, slots=True)
class DiaryRow:
    """A diary export row, preserving its calendar date and rating."""

    title: str
    year: int | None
    watched_date: str
    rating: int | None
    url: str | None


def _url(value: str) -> str | None:
    if not value:
        return None
    try:
        parts = urlsplit(value)
        valid = (
            parts.scheme == "https"
            and parts.hostname in {"letterboxd.com", "www.letterboxd.com", "boxd.it"}
            and parts.username is None
            and parts.password is None
            and parts.port is None
            and not parts.query
            and not parts.fragment
            and len(value) <= 500
            and (
                parts.hostname == "boxd.it"
                and re.fullmatch(r"/[A-Za-z0-9]+", parts.path) is not None
                or parts.hostname in {"letterboxd.com", "www.letterboxd.com"}
                and re.fullmatch(r"/film/[A-Za-z0-9-]+/?", parts.path) is not None
            )
        )
    except ValueError:
        valid = False
    if not valid:
        raise ValueError("Invalid Letterboxd film URI")
    return value


def parse_diary(content: str) -> tuple[DiaryRow, ...]:
    """Read a bounded UTF-8 diary CSV, rejecting malformed or incomplete rows."""
    if not isinstance(content, str) or len(content.encode("utf-8")) > MAX_BYTES:
        raise ValueError("Diary CSV exceeds the size limit")
    try:
        reader = csv.DictReader(
            io.StringIO(content.lstrip("\ufeff"), newline=""), strict=True
        )
        headers = reader.fieldnames
        if (
            headers is None
            or len(headers) != len(set(headers))
            or not {"Name", "Year", "Watched Date"} <= set(headers)
        ):
            raise ValueError("Expected a Letterboxd diary CSV")
        rows: list[DiaryRow] = []
        for item in reader:
            if len(rows) >= MAX_ROWS:
                raise ValueError("Diary CSV exceeds the row limit")
            if None in item or any(value is None for value in item.values()):
                raise ValueError("Invalid diary row")
            title = item["Name"].strip()
            year_text = item["Year"].strip()
            day = item["Watched Date"].strip()
            if not title or len(title) > 500:
                raise ValueError("Invalid diary title")
            parsed_date = date.fromisoformat(day)
            if parsed_date.isoformat() != day or not 2 <= parsed_date.year <= 9998:
                raise ValueError("Invalid diary date")
            year = int(year_text) if year_text else None
            if year is not None and (len(year_text) != 4 or not 1800 <= year <= 9999):
                raise ValueError("Invalid diary release year")
            rating_text = item.get("Rating", "").strip()
            rating = None
            if rating_text:
                number = Decimal(rating_text) * 2
                if (
                    not number.is_finite()
                    or number != number.to_integral_value()
                    or not 1 <= number <= 10
                ):
                    raise ValueError("Invalid diary rating")
                rating = int(number)
            rows.append(
                DiaryRow(
                    title,
                    year,
                    day,
                    rating,
                    _url(item.get("Letterboxd URI", "").strip()),
                )
            )
        if not rows:
            raise ValueError("Diary CSV contains no entries")
        return tuple(rows)
    except (csv.Error, DecimalException, OverflowError):
        raise ValueError("Invalid diary CSV") from None


class _Index:
    """Index a snapshot once for bounded matching and duplicate checks."""

    def __init__(self, library: Library, profile_id: str, timezone: ZoneInfo) -> None:
        self.media: dict[str, Media] = {}
        self.titles: dict[str, list[Media]] = {}
        self.urls: dict[str, dict[str, Media]] = {}
        self.years: dict[str, set[int]] = {}
        self.days: set[tuple[str, str]] = set()
        self.profile_id = profile_id
        self.timezone = timezone
        for media in library.media:
            self.add_media(media)
        for viewing in library.viewings:
            self.add_viewing(viewing)

    def add_media(self, media: Media) -> None:
        self.media[media.id] = media
        if media.media_type is not MediaType.MOVIE:
            return
        self.titles.setdefault(media.title.casefold().strip(), []).append(media)
        for ref in media.external_ids:
            if ref.namespace == "letterboxd":
                self.urls.setdefault(ref.value, {})[media.id] = media

    def add_viewing(self, viewing: Viewing) -> None:
        media = self.media[viewing.media_id]
        if viewing.profile_id != self.profile_id:
            return
        if viewing.diary_year is not None:
            self.years.setdefault(media.id, set()).add(viewing.diary_year)
        if viewing.diary_url and media.media_type is MediaType.MOVIE:
            self.urls.setdefault(viewing.diary_url, {})[media.id] = media
        if viewing.profile_id == self.profile_id:
            self.days.add(
                (
                    media.id,
                    viewing.watched_at.astimezone(self.timezone).date().isoformat(),
                )
            )
            if viewing.diary_date:
                self.days.add((media.id, viewing.diary_date))

    def candidates(self, row: DiaryRow) -> list[Media]:
        if row.url and row.url in self.urls:
            return list(self.urls[row.url].values())
        return [
            media
            for media in self.titles.get(row.title.casefold().strip(), [])
            if row.year is None
            or not self.years.get(media.id)
            or row.year in self.years[media.id]
        ]


def preview(
    library: Library, profile_id: str, rows: tuple[DiaryRow, ...], timezone: ZoneInfo
) -> list[dict[str, Any]]:
    validate_uuid(profile_id)
    if profile_id != library.household_profile.id and not any(
        profile.id == profile_id for profile in library.profiles
    ):
        raise LookupError("Profile not found")
    index = _Index(library, profile_id, timezone)
    result = []
    for row_index, row in enumerate(rows):
        candidates = index.candidates(row)
        result.append(
            {
                "index": row_index,
                "title": row.title,
                "year": row.year,
                "watched_date": row.watched_date,
                "rating": row.rating,
                "url": row.url,
                "candidates": [
                    {
                        "id": media.id,
                        "title": media.title,
                        "duplicate": (media.id, row.watched_date) in index.days,
                    }
                    for media in candidates
                ],
            }
        )
    return result


async def commit(
    repository: LibraryRepository,
    profile_id: str,
    rows: tuple[DiaryRow, ...],
    selections: dict[int, str],
    timezone: ZoneInfo,
    expected_revision: int,
) -> MutationResult[int]:
    """Commit explicitly matched rows together, checking duplicates under the lock."""
    validate_uuid(profile_id)
    if any(
        type(index) is not int or not 0 <= index < len(rows) for index in selections
    ):
        raise ValueError("Invalid diary selection")

    def change(library: Library) -> tuple[Library, int]:
        if profile_id != library.household_profile.id and not any(
            profile.id == profile_id for profile in library.profiles
        ):
            raise LookupError("Profile not found")
        viewings = list(library.viewings)
        media_items = list(library.media)
        index = _Index(library, profile_id, timezone)
        created: dict[tuple[str, int | None, str | None], Media] = {}
        now = datetime.now(UTC)
        for row_index, media_id in selections.items():
            row = rows[row_index]
            if media_id == "new":
                key = (row.title.casefold().strip(), row.year, row.url)
                media = created.get(key)
                if media is None:
                    if index.candidates(row):
                        raise ValueError("Select the existing matching movie")
                    refs = (
                        (ExternalIdentifier("letterboxd", row.url),) if row.url else ()
                    )
                    media = Media(str(uuid4()), MediaType.MOVIE, row.title, refs)
                    media_items.append(media)
                    index.add_media(media)
                    created[key] = media
                media_id = media.id
            else:
                validate_uuid(media_id)
                media = index.media.get(media_id)
            if media is None or media.media_type is not MediaType.MOVIE:
                raise ValueError("Selected movie does not exist")
            if (media_id, row.watched_date) in index.days:
                raise ValueError("A viewing already exists for that movie and date")
            watched = datetime.combine(
                date.fromisoformat(row.watched_date), time(12), timezone
            ).astimezone(UTC)
            viewing = Viewing(
                str(uuid4()),
                profile_id,
                media_id,
                watched,
                now,
                now,
                diary_date=row.watched_date,
                diary_rating=row.rating,
                diary_url=row.url,
                diary_year=row.year,
            )
            viewings.append(viewing)
            index.add_viewing(viewing)
        return replace(
            library, media=tuple(media_items), viewings=tuple(viewings)
        ), len(selections)

    return await repository.async_apply(change, expected_revision=expected_revision)

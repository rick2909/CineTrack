"""Provider-independent availability matching tests."""

from datetime import UTC, datetime

from custom_components.cinetrack.availability import match_subscriptions
from custom_components.cinetrack.metadata import (
    ProviderAvailability,
    WatchProvider,
)


def test_subscription_matching_only_applies_to_subscription_category() -> None:
    availability = ProviderAvailability(
        region="NL",
        fetched_at=datetime.now(UTC),
        link="https://www.themoviedb.org/movie/42/watch?locale=NL",
        providers=(
            WatchProvider(8, "Subscription", None, ("subscription", "rent")),
            WatchProvider(2, "Store", None, ("rent", "buy")),
            WatchProvider(3, "Free", None, ("free", "free_with_ads")),
        ),
    )

    result = match_subscriptions(availability, frozenset({8, 2, 3}))

    assert [provider.included_in_subscription for provider in result.providers] == [
        True,
        False,
        False,
    ]

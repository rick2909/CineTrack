"""Application projections for provider availability and user subscriptions."""

from dataclasses import dataclass
from datetime import datetime

from .metadata import AvailabilityCategory, ProviderAvailability


@dataclass(frozen=True, slots=True)
class AvailabilityProvider:
    """A provider with a match against configured subscriptions."""

    provider_id: int
    name: str
    logo_path: str | None
    categories: tuple[AvailabilityCategory, ...]
    included_in_subscription: bool


@dataclass(frozen=True, slots=True)
class AvailabilityResult:
    """Region-specific availability decorated with subscription matches."""

    region: str
    fetched_at: datetime
    link: str | None
    providers: tuple[AvailabilityProvider, ...]


def match_subscriptions(
    availability: ProviderAvailability, subscription_ids: frozenset[int]
) -> AvailabilityResult:
    """Match only subscription-category listings; rent and buy never qualify."""
    return AvailabilityResult(
        region=availability.region,
        fetched_at=availability.fetched_at,
        link=availability.link,
        providers=tuple(
            AvailabilityProvider(
                provider_id=provider.provider_id,
                name=provider.name,
                logo_path=provider.logo_path,
                categories=provider.categories,
                included_in_subscription=(
                    "subscription" in provider.categories
                    and provider.provider_id in subscription_ids
                ),
            )
            for provider in availability.providers
        ),
    )

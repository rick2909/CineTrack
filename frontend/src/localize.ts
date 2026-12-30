import type { Hass } from "./client";

const dutch = {
  "Overview": "Overzicht",
  "Discover": "Ontdekken",
  "My Library": "Mijn bibliotheek",
  "Watchlist": "Kijklijst",
  "History": "Geschiedenis",
  "Where to Watch": "Waar te kijken",
  "Requests": "Aanvragen",
  "Settings": "Instellingen",
  "About & credits": "Over & credits",
  "Your cinema": "Jouw bioscoop",
  "Back to": "Terug naar",
  "In your library": "In je bibliotheek",
  "On your watchlist": "Op je kijklijst",
  "Titles watched": "Bekeken titels",
  "Viewing sessions": "Kijkbeurten",
  "Recently watched": "Recent bekeken",
  "All history": "Volledige geschiedenis",
  "Your viewing history will show up here after your first viewing.": "Je kijkgeschiedenis verschijnt hier na je eerste kijkbeurt.",
  "Watchlist highlights": "Uitgelicht op je kijklijst",
  "View watchlist": "Kijklijst bekijken",
  "Your watchlist is empty. Search for a title in Discover to add one.": "Je kijklijst is leeg. Zoek een titel bij Ontdekken om deze toe te voegen.",
  "Recently added": "Recent toegevoegd",
  "Open library": "Bibliotheek openen",
  "Your library is empty. Add a title from Discover to get started.": "Je bibliotheek is leeg. Voeg een titel toe via Ontdekken om te beginnen.",
  "Suggested for you": "Aanbevolen voor jou",
  "Try again": "Opnieuw proberen",
  "Loading CineTrack": "CineTrack laden",
  "Connecting to your library.": "Verbinden met je bibliotheek.",
  "Connection lost": "Verbinding verbroken",
  "Waiting for Home Assistant to reconnect.": "Wachten tot Home Assistant opnieuw verbinding maakt.",
  "Could not load CineTrack": "CineTrack kon niet worden geladen",
  "Check that the integration is available, then try again.": "Controleer of de integratie beschikbaar is en probeer het opnieuw.",
  "CineTrack Watchlist": "CineTrack-kijklijst",
  "CineTrack Recently Watched": "CineTrack recent bekeken",
  "CineTrack Subscriptions": "CineTrack-abonnementen",
  "CineTrack Random Recommendation": "CineTrack willekeurige aanbeveling",
  "CineTrack Pending Requests": "CineTrack openstaande aanvragen",
  "Title": "Titel",
  "Maximum items": "Maximumaantal",
  "Media type": "Mediatype",
  "Movies and TV shows": "Films en series",
  "Movies": "Films",
  "TV shows": "Series",
  "Choose from": "Kiezen uit",
  "Library and watchlist": "Bibliotheek en kijklijst",
  "Library": "Bibliotheek",
  "Movie": "Film",
  "TV show": "Serie",
  "Pending approval": "Wacht op goedkeuring",
  "Approved · availability not confirmed": "Goedgekeurd · beschikbaarheid niet bevestigd",
  "Outcome not confirmed": "Uitkomst niet bevestigd",
  "Last known local request status. Refresh in CineTrack to reconcile with Jellyseerr.": "Laatst bekende lokale aanvraagstatus. Vernieuw in CineTrack om met Jellyseerr te synchroniseren.",
  "CineTrack could not be loaded. Check the integration and administrator access.": "CineTrack kon niet worden geladen. Controleer de integratie en beheerderstoegang.",
  "Loading CineTrack…": "CineTrack laden…",
  "Home Assistant is disconnected.": "De verbinding met Home Assistant is verbroken.",
  "No confirmed subscription matches to show.": "Geen bevestigde overeenkomsten met abonnementen om weer te geven.",
  "No matching titles to show.": "Geen overeenkomende titels om weer te geven.",
  "Open CineTrack": "CineTrack openen",
  "Choose again": "Opnieuw kiezen",
  "Refresh": "Vernieuwen",
  "This product uses the TMDB API but is not endorsed or certified by TMDB.": "Dit product gebruikt de TMDB-API, maar wordt niet ondersteund of gecertificeerd door TMDB.",
  "Powered by": "Mogelijk gemaakt door",
} as const;

export type TranslationKey = keyof typeof dutch;

export function language(hass?: Hass): string {
  return (hass?.language ?? hass?.locale?.language ?? "en").toLowerCase().split(/[-_]/)[0];
}

export function localize(hass: Hass | undefined, text: TranslationKey): string {
  return language(hass) === "nl" ? dutch[text] : text;
}

export function availabilityCheckSummary(hass: Hass | undefined, checked: number, total: number, failures: number): string {
  if (language(hass) === "nl") {
    return `${checked} van ${total} titels gecontroleerd${failures ? `; ${failures} controles mislukt of verlopen` : ""}. Resultaten kunnen onvolledig zijn. Streaminggegevens van JustWatch via TMDB.`;
  }
  return `Checked ${checked} of ${total} titles${failures ? `; ${failures} checks failed or expired` : ""}. Results may be incomplete. Streaming data provided by JustWatch via TMDB.`;
}

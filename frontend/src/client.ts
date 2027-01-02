export interface Hass {
  connected: boolean;
  connection: object;
  user?: { id: string };
  language?: string;
  locale?: {
    language: string;
    date_format: "language" | "system" | "DMY" | "MDY" | "YMD" | "custom";
    date_format_custom?: string;
    time_format: "language" | "system" | "12" | "24";
    time_zone: "local" | "server";
  };
  config?: { time_zone: string };
  callWS<T>(message: Record<string, unknown>): Promise<T>;
}

export type MediaType = "movie" | "tv";
export type CollectionKind = "library" | "watchlist";
export type RequestStatus = "pending" | "approved" | "declined" | "available" | "failed" | "unknown";

export interface ExternalIdentifier {
  namespace: string;
  value: string;
}

export interface Media {
  id: string;
  media_type: MediaType;
  title: string;
  external_ids: ExternalIdentifier[];
}

export interface MediaCard {
  id?: string;
  media_type: MediaType;
  title: string;
  overview?: string | null;
  release_date?: string | null;
  poster_path?: string | null;
  backdrop_path?: string | null;
  external_id?: string;
  external_ids?: ExternalIdentifier[];
}

export interface Overview {
  profile: { id: string; name: string };
  role: "admin" | "user";
  revision: number;
  counts: { library: number; watchlist: number; watched: number; viewings: number };
}

export interface Rating {
  profile_id: string;
  media_id: string;
  value: number;
  updated_at: string;
}

export interface TVProgress {
  profile_id: string;
  media_id: string;
  season: number;
  episode: number;
  updated_at: string;
}

export interface Viewing {
  id: string;
  profile_id: string;
  media_id: string;
  watched_at: string;
  created_at: string;
  updated_at: string;
  notes: string | null;
  season: number | null;
  episode: number | null;
  diary_date?: string | null;
  diary_rating?: number | null;
  diary_url?: string | null;
  diary_year?: number | null;
}

export function nextEpisode(
  viewings: Viewing[], seasons: MetadataDetails["seasons"] = [],
): { season: number; episode: number } {
  const latest = viewings
    .filter((viewing) => viewing.season !== null && viewing.episode !== null)
    .reduce<Viewing | undefined>((current, viewing) =>
      !current || new Date(viewing.watched_at).getTime() > new Date(current.watched_at).getTime()
        ? viewing : current, undefined);
  if (!latest || latest.season === null || latest.episode === null) {
    return { season: 1, episode: 1 };
  }
  const { season: latestSeason, episode: latestEpisode } = latest;
  const current = seasons.find((season) => season.season_number === latestSeason);
  const next = seasons.find((season) => season.season_number === latestSeason + 1 && season.episode_count > 0);
  if (current && next && current.episode_count > 0 && latestEpisode === current.episode_count) {
    return { season: next.season_number, episode: 1 };
  }
  return { season: latestSeason, episode: latestEpisode + 1 };
}

export interface LocalDetails {
  revision: number;
  media: Media;
  rating: Rating | null;
  progress: TVProgress | null;
  in_library: boolean;
  in_watchlist: boolean;
  viewings: Viewing[];
}

export interface MediaRequest {
  id: string;
  profile_id: string;
  media_id: string;
  request_type: MediaType;
  provider: string;
  external_request_id: string | null;
  status: RequestStatus;
  created_at: string;
  updated_at: string;
}

export interface RequestHistoryItem {
  request: MediaRequest;
  media: Media;
}

export type JellyseerrLibraryStatus =
  | "not_found"
  | "unknown"
  | "pending"
  | "processing"
  | "partially_available"
  | "available"
  | "removed";

export type JellyseerrRequestStatus = "pending" | "approved" | "declined" | "unknown";

export interface JellyseerrStatus {
  configured: boolean;
  local_request_status?: RequestStatus | null;
  local_request_id?: string | null;
  library_status?: JellyseerrLibraryStatus;
  already_in_library?: boolean;
  request_status?: JellyseerrRequestStatus | null;
}

export interface JellyseerrSearchResult extends MediaCard {
  media_type: MediaType;
  external_id: string;
  title: string;
  overview: string | null;
  release_date: string | null;
  poster_path: string | null;
  library_status: JellyseerrLibraryStatus;
  request_status: JellyseerrRequestStatus | null;
}

export interface MetadataReference {
  media_type: MediaType;
  external_id: ExternalIdentifier;
}

export interface MetadataSummary {
  reference: MetadataReference;
  title: string;
  overview: string | null;
  release_date: string | null;
  poster_path: string | null;
  backdrop_path: string | null;
}

export function metadataMediaCard(summary: MetadataSummary): MediaCard {
  return {
    ...summary,
    media_type: summary.reference.media_type,
    external_id: summary.reference.external_id.value,
  };
}

export interface MetadataPage {
  items: MetadataSummary[];
  page: number;
  total_pages: number;
}

export interface MetadataDetails {
  summary: MetadataSummary;
  genres: { id: string; name: string }[];
  cast: { name: string; role: string | null }[];
  crew: { name: string; role: string | null }[];
  recommendations: MetadataSummary[];
  fetched_at: string;
  language: string;
  seasons?: { season_number: number; episode_count: number }[];
}

export type AvailabilityCategory =
  | "subscription"
  | "free"
  | "free_with_ads"
  | "rent"
  | "buy";

export interface AvailabilityProvider {
  provider_id: number;
  name: string;
  logo_path: string | null;
  categories: AvailabilityCategory[];
  included_in_subscription: boolean;
}

export interface AvailabilityDetails {
  region: string;
  fetched_at: string;
  link: string | null;
  providers: AvailabilityProvider[];
}

export function availabilityIsStale(
  availability: AvailabilityDetails,
  now = Date.now(),
): boolean {
  const fetchedAt = Date.parse(availability.fetched_at);
  return !Number.isFinite(fetchedAt) || now - fetchedAt >= 12 * 60 * 60 * 1000;
}

export interface ViewingHistoryItem {
  viewing: Viewing;
  media: Media;
  rating: Rating | null;
}

export interface RecentCollectionItem {
  media: Media;
  added_at: string;
}

export interface QueryResult<T> {
  revision: number;
  items: T[];
}

export interface MutationResult<T> {
  revision: number;
  changed: boolean;
  value: T | null;
}

export function getOverview(hass: Hass, entryId: string): Promise<Overview> {
  return hass.callWS({ type: "cinetrack/v1/overview", config_entry_id: entryId });
}

export async function getRequests(
  hass: Hass, entryId: string, profileId: string,
): Promise<RequestHistoryItem[]> {
  const result = await query<RequestHistoryItem>(hass, "requests", entryId, profileId);
  return result.items;
}

export async function searchJellyseerr(
  hass: Hass, entryId: string, queryText: string,
): Promise<{ configured: boolean; items: JellyseerrSearchResult[] }> {
  const result = await hass.callWS<{ configured: boolean; items: JellyseerrSearchResult[] }>({
    type: "cinetrack/v1/jellyseerr/search",
    config_entry_id: entryId,
    query: queryText,
  });
  return result;
}

export async function getJellyseerrStatus(
  hass: Hass, entryId: string, profileId: string, mediaType: MediaType, externalId: string,
): Promise<JellyseerrStatus> {
  const result = await hass.callWS<{ status: JellyseerrStatus }>({
    type: "cinetrack/v1/jellyseerr/status",
    config_entry_id: entryId,
    profile_id: profileId,
    media_type: mediaType,
    external_id: externalId,
  });
  return result.status;
}

export async function getCollection(
  hass: Hass, entryId: string, profileId: string, collection: CollectionKind,
): Promise<Media[]> {
  const result = await hass.callWS<{ items: Media[] }>({
    type: `cinetrack/v1/${collection}`,
    config_entry_id: entryId,
    profile_id: profileId,
  });
  return result.items;
}

export async function getMediaList(hass: Hass, entryId: string, profileId: string): Promise<Media[]> {
  const result = await query<Media>(hass, "media/list", entryId, profileId);
  return result.items;
}

export async function getDetailedHistory(
  hass: Hass, entryId: string, profileId: string,
): Promise<ViewingHistoryItem[]> {
  const result = await query<ViewingHistoryItem>(hass, "history/detailed", entryId, profileId);
  return result.items;
}

export async function getRecentCollection(
  hass: Hass, entryId: string, profileId: string, kind: CollectionKind,
): Promise<RecentCollectionItem[]> {
  const result = await hass.callWS<{ items: RecentCollectionItem[] }>({
    type: "cinetrack/v1/collection/recent",
    config_entry_id: entryId,
    profile_id: profileId,
    kind,
  });
  return result.items;
}

export async function getLocalDetails(
  hass: Hass, entryId: string, profileId: string, mediaId: string,
): Promise<LocalDetails> {
  return hass.callWS({
    type: "cinetrack/v1/details",
    config_entry_id: entryId,
    profile_id: profileId,
    media_id: mediaId,
  });
}

export async function findLocalMedia(
  hass: Hass, entryId: string, profileId: string, mediaType: MediaType, externalId: ExternalIdentifier,
): Promise<{ revision: number; media: Media | null }> {
  return hass.callWS({
    type: "cinetrack/v1/media/lookup",
    config_entry_id: entryId,
    profile_id: profileId,
    media_type: mediaType,
    namespace: externalId.namespace,
    external_id: externalId.value,
  });
}

export async function searchMetadata(
  hass: Hass, entryId: string, mediaType: MediaType, queryText: string, page = 1,
): Promise<MetadataPage> {
  const result = await hass.callWS<{ metadata: MetadataPage }>({
    type: "cinetrack/v1/metadata/search",
    config_entry_id: entryId,
    media_type: mediaType,
    query: queryText,
    page,
    ...(hass.language ? { language: hass.language } : {}),
  });
  return result.metadata;
}

export async function discoverMetadata(
  hass: Hass, entryId: string, mediaType: MediaType, page = 1,
): Promise<MetadataPage> {
  const result = await hass.callWS<{ metadata: MetadataPage }>({
    type: "cinetrack/v1/metadata/discover",
    config_entry_id: entryId,
    media_type: mediaType,
    page,
  });
  return result.metadata;
}

export async function getMetadata(
  hass: Hass, entryId: string, mediaType: MediaType, externalId: string,
): Promise<MetadataDetails> {
  const result = await hass.callWS<{ metadata: MetadataDetails }>({
    type: "cinetrack/v1/metadata/details",
    config_entry_id: entryId,
    media_type: mediaType,
    external_id: externalId,
    ...(hass.language ? { language: hass.language } : {}),
  });
  return result.metadata;
}

export async function getAvailability(
  hass: Hass,
  entryId: string,
  mediaType: MediaType,
  externalId: string,
  refresh = false,
): Promise<AvailabilityDetails> {
  const result = await hass.callWS<{ availability: AvailabilityDetails }>({
    type: "cinetrack/v1/metadata/availability",
    config_entry_id: entryId,
    media_type: mediaType,
    external_id: externalId,
    refresh,
  });
  return result.availability;
}

export async function createRequest(
  hass: Hass, entryId: string, profileId: string, revision: number, mediaId: string,
): Promise<MutationResult<MediaRequest>> {
  return mutate<MediaRequest>(
    hass, "request/create", entryId, profileId, revision, { media_id: mediaId },
  );
}

export async function refreshRequest(
  hass: Hass, entryId: string, profileId: string, requestId: string,
): Promise<MutationResult<MediaRequest> & { removed: boolean }> {
  return hass.callWS({
    type: "cinetrack/v1/requests/refresh",
    config_entry_id: entryId,
    profile_id: profileId,
    request_id: requestId,
  });
}

export async function removeRequest(
  hass: Hass, entryId: string, profileId: string, revision: number, requestId: string,
): Promise<MutationResult<MediaRequest> & { removed: boolean }> {
  return hass.callWS({
    type: "cinetrack/v1/requests/remove",
    config_entry_id: entryId,
    profile_id: profileId,
    expected_revision: revision,
    request_id: requestId,
  });
}

export async function query<T>(
  hass: Hass, command: string, entryId: string, profileId: string,
): Promise<QueryResult<T>> {
  return hass.callWS({
    type: `cinetrack/v1/${command}`,
    config_entry_id: entryId,
    profile_id: profileId,
  });
}

export async function mutate<T>(
  hass: Hass, command: string, entryId: string, profileId: string, revision: number,
  fields: Record<string, unknown>,
): Promise<MutationResult<T>> {
  return hass.callWS({
    type: `cinetrack/v1/${command}`,
    config_entry_id: entryId,
    profile_id: profileId,
    expected_revision: revision,
    ...fields,
  });
}

export function artworkUrl(
  path?: string | null,
  size: "w92" | "w342" | "w500" = "w342",
): string | undefined {
  if (!path || !/^\/[A-Za-z0-9._/-]+$/.test(path) || path.includes("..")) return undefined;
  return `https://image.tmdb.org/t/p/${size}${path}`;
}

export function localMediaCard(media: Media): MediaCard {
  const tmdb = media.external_ids?.find((id) => id.namespace === "tmdb");
  return { ...media, external_id: tmdb?.value };
}

export function dateTimeLocal(value: string): string {
  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export function formatHassDate(hass: Hass | undefined, value: string): string {
  const locale = hass?.locale;
  const language = locale?.date_format === "system" ? undefined : locale?.language ?? hass?.language;
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const timeZone = dateOnly ? "UTC" : locale?.time_zone === "server" ? hass?.config?.time_zone : undefined;
  const date = new Date(dateOnly ? `${value}T00:00:00Z` : value);
  const formatter = new Intl.DateTimeFormat(language, {
    year: "numeric", month: "numeric", day: "numeric", timeZone,
  });
  if (locale?.date_format === "custom" && locale.date_format_custom) {
    const pattern = locale.date_format_custom;
    const tokens = pattern.match(/YYYY|YY|MM|M|DD|D|[-/. ]/g);
    const fields = tokens?.filter((token) => /^[YMD]/.test(token)).map((token) => token[0]);
    if (tokens?.join("") === pattern && fields?.length === 3 && new Set(fields).size === 3) {
      return tokens.map((token) => {
        const field = token[0] === "Y" ? "year" : token[0] === "M" ? "month" : token[0] === "D" ? "day" : undefined;
        if (!field) return token;
        const width = token === "YY" || token === "MM" || token === "DD" ? "2-digit" : "numeric";
        return new Intl.DateTimeFormat(language, { [field]: width, timeZone })
          .formatToParts(date).find((part) => part.type === field)!.value;
      }).join("");
    }
  }
  let dateText = formatter.format(date);
  if (locale?.date_format === "DMY" || locale?.date_format === "MDY" || locale?.date_format === "YMD") {
    const parts = formatter.formatToParts(date);
    const fields = {
      D: parts.find((part) => part.type === "day")?.value,
      M: parts.find((part) => part.type === "month")?.value,
      Y: parts.find((part) => part.type === "year")?.value,
    };
    const values = locale.date_format.split("").map((key) => fields[key as keyof typeof fields]);
    let index = 0;
    dateText = parts.map((part) =>
      part.type === "day" || part.type === "month" || part.type === "year"
        ? values[index++]
        : part.value,
    ).join("");
  }
  return dateText;
}

export function formatHassDateTime(hass: Hass | undefined, value: string, dateOnly = false): string {
  const dateText = formatHassDate(hass, value);
  if (dateOnly) return dateText;
  const locale = hass?.locale;
  const timeLanguage = locale?.language ?? hass?.language;
  const hourLanguage = locale?.time_format === "system" ? undefined : timeLanguage;
  const hour12 = locale?.time_format === "12" ? true
    : locale?.time_format === "24" ? false
    : new Intl.DateTimeFormat(hourLanguage, { hour: "numeric" }).resolvedOptions().hour12;
  const timeZone = locale?.time_zone === "server" ? hass?.config?.time_zone : undefined;
  const time = new Intl.DateTimeFormat(timeLanguage, {
    hour: "numeric", minute: "2-digit", hourCycle: hour12 ? "h12" : "h23", timeZone,
  }).format(new Date(value));
  return `${dateText}, ${time}`;
}

export function letterboxdLink(title: string, url?: string | null): string {
  if (url) {
    try {
      const parsed = new URL(url);
      if (parsed.protocol === "https:" && !parsed.username && !parsed.password &&
        !parsed.port && !parsed.search && !parsed.hash &&
        ((["letterboxd.com", "www.letterboxd.com"].includes(parsed.hostname) &&
          /^\/film\/[a-zA-Z0-9-]+\/?$/.test(parsed.pathname)) ||
         (parsed.hostname === "boxd.it" && /^\/[a-zA-Z0-9]+$/.test(parsed.pathname)))) {
        return parsed.href;
      }
    } catch {
      // Fall back to the public search page.
    }
  }
  return `https://letterboxd.com/search/${encodeURIComponent(title)}/`;
}

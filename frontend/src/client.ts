export interface Hass {
  connected: boolean;
  connection: object;
  callWS<T>(message: Record<string, unknown>): Promise<T>;
}

export interface Overview {
  profile: { id: string; name: string };
  revision: number;
  counts: { library: number; watchlist: number; watched: number; viewings: number };
}

export interface Media {
  id: string;
  media_type: "movie" | "tv";
  title: string;
}

export function getOverview(hass: Hass, entryId: string): Promise<Overview> {
  return hass.callWS({ type: "cinetrack/v1/overview", config_entry_id: entryId });
}

export async function getCollection(
  hass: Hass, entryId: string, profileId: string, collection: "library" | "watchlist",
): Promise<Media[]> {
  const result = await hass.callWS<{ items: Media[] }>({
    type: `cinetrack/v1/${collection}`,
    config_entry_id: entryId,
    profile_id: profileId,
  });
  return result.items;
}

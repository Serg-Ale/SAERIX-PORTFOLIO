// The releases, split by mood: the club tracks and the piano pieces never share a list, so nobody gets a drop
// when they expected a sonata. Titles and artists live in the messages, under lxndr.releases.
import { START_AT } from "./deck"

const art = (id: string) => `https://i1.sndcdn.com/artworks-${id}-t500x500.jpg`
const soundcloud = (id: number, secret?: string) => `https://api.soundcloud.com/tracks/${id}${secret ? `?secret_token=${secret}` : ""}`

export const SIDES = ["club", "piano"] as const
export type Side = (typeof SIDES)[number]

// `moment` is in seconds. `sc: null` is the track the page hosts itself. `page` is the public SoundCloud page of the track.
// "Reality Isn't Real" (track2) is gone from SoundCloud (404 on 2026-12-11); it comes back with a working link.
export const TRACKS: { key: string; side: Side; moment: number; art: string; sc: string | null; page: string | null }[] = [
  { key: "track1", side: "club", moment: START_AT, art: art("hcWlmLsWxpCVUBus-4W5nZw"), sc: null, page: "https://soundcloud.com/saerixxx/bunn1-lxndr-flow-with-me" },
  { key: "track3", side: "club", moment: 93, art: art("FL9gWbVIp3rnzIpL-LvZHFQ"), sc: soundcloud(2340623324, "s-TPc7nyTAb9a"), page: "https://soundcloud.com/saerixxx/lxndr-bunn1-requiem-original" },
  { key: "track4", side: "club", moment: 205, art: art("cbFKi8aNIi7zNpXd-A1KeoA"), sc: soundcloud(2340620486, "s-4s8CoJewCEq"), page: "https://soundcloud.com/saerixxx/lxndr-bunn1-throes" },
  { key: "track6", side: "piano", moment: 196, art: art("XoohI6IzvWKkZRpA-KW7eug"), sc: soundcloud(1233334432), page: null },
  { key: "track5", side: "piano", moment: 446, art: art("Hhp3MqC4HHmnYxd9-eWdeSg"), sc: soundcloud(1234264873), page: null },
]

/**
 * Which conditions each rating round compares, as stored in screens/rating-key.json (no browser, importable from tests).
 * `rating.ts build` writes the rounds into the key, so `reveal` scores a kit with the rounds it was built with,
 * whatever the current defaults are. A key without `rounds` is the pilot kit (2026-12-12): A vs B and A2 vs B2.
 */
export type Round = { round: string; a: string; b: string };
export type KeyItem = { id: string; round: string; page: string; viewport: string; left: string; right: string };
export type RatingKey = { seed?: number; rounds?: Round[]; items: KeyItem[] };

/** The paired rerun: each A*i* against the AE*i* tuned from its commit. */
export const RERUN_ROUNDS: Round[] = [
  { round: "1", a: "A1", b: "AE1" },
  { round: "2", a: "A2", b: "AE2" },
  { round: "3", a: "A3", b: "AE3" },
];
/** Build-time vs retrofit (#200): each AE*i* (enja after the build) against the B*i* built with enja from the start. */
export const BUILD_TIME_ROUNDS: Round[] = [
  { round: "1", a: "AE1", b: "B1" },
  { round: "2", a: "AE2", b: "B2" },
  { round: "3", a: "AE3", b: "B3" },
];
/** The pilot kit, built before keys carried their rounds. */
export const PILOT_ROUNDS: Round[] = [
  { round: "1", a: "A", b: "B" },
  { round: "2", a: "A2", b: "B2" },
];

/** The key's rounds (the pilot's when it has none). Throws when an item's conditions are not its round's, so a kit is never scored against the wrong pairs. */
export function keyRounds(key: RatingKey): Round[] {
  const rounds = key.rounds ?? PILOT_ROUNDS;
  for (const it of key.items) {
    const r = rounds.find((x) => x.round === it.round);
    const pair = r ? [r.a, r.b].sort().join() : "";
    if (!r || [it.left, it.right].sort().join() !== pair) {
      throw new Error(`rating key item ${it.id} (round ${it.round}: ${it.left} vs ${it.right}) does not match the key's rounds (${rounds.map((x) => `${x.round}: ${x.a} vs ${x.b}`).join("; ")})`);
    }
  }
  return rounds;
}

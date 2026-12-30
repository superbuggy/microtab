import { beforeEach, describe, expect, it, vi } from "vitest";

import { shareHashFor, type FretlessPayload } from "../../definitions/share-codec";
import { BOARD_MODE_STORAGE_KEY } from "../../effects/localStorage";

const DEFAULT_SCALE_TEXT = "9/8\n5/4\n4/3\n3/2\n5/3\n15/8\n2";

const sharedPayload: FretlessPayload = {
  scaleText: "5/4\n3/2\n7/4\n2",
  periods: 1,
  temperamentName: "none",
  tuningScheme: "cte",
  stringRootFrequencies: { string6: 110, string5: 146.83 },
};

// share-link.ts acts at import time, before vue-router would normalize the
// hash — mirror the import order used in main.ts.
async function importShareLink() {
  vi.resetModules();
  await import("../share-link");
  const { useFretlessScale } = await import("../fretless");
  const { useFretBoardControls } = await import("../fretboard-controls");
  return { useFretlessScale, useFretBoardControls };
}

// Seed the hash before the dynamic import and return the read-back value,
// in case jsdom normalizes any characters.
function seedHash(hash: string) {
  window.location.hash = hash;
  return window.location.hash;
}

async function expectUntouched(
  seededHash: string,
) {
  const { useFretlessScale, useFretBoardControls } = await importShareLink();
  expect(useFretlessScale().scaleText.value).toBe(DEFAULT_SCALE_TEXT);
  expect(useFretBoardControls().boardMode.value).toBe("fretted");
  expect(localStorage.getItem(BOARD_MODE_STORAGE_KEY)).toBeNull();
  expect(window.location.hash).toBe(seededHash);
}

describe("fretless share links", () => {
  beforeEach(() => {
    localStorage.clear();
    history.replaceState(null, "", window.location.pathname);
  });

  it("applies the payload, switches the board to fretless, and rewrites the hash", async () => {
    seedHash(shareHashFor(sharedPayload));

    const { useFretlessScale, useFretBoardControls } = await importShareLink();

    const { scaleText, periods, temperamentName, tuningScheme, stringRootFrequencies } =
      useFretlessScale();
    expect(scaleText.value).toBe("5/4\n3/2\n7/4\n2");
    expect(periods.value).toBe(1);
    expect(temperamentName.value).toBe("none");
    expect(tuningScheme.value).toBe("cte");
    expect(stringRootFrequencies.value).toEqual({
      string6: 110,
      string5: 146.83,
    });

    expect(useFretBoardControls().boardMode.value).toBe("fretless");
    expect(window.location.hash).toBe("#/");
  });

  it("does nothing without a hash", async () => {
    await expectUntouched("");
  });

  it("ignores a hash for another feature", async () => {
    const seeded = seedHash("#tab=abc123");
    await expectUntouched(seeded);
  });

  it("ignores a garbage fretless payload", async () => {
    const seeded = seedHash("#fretless=!!not-a-payload!!");
    await expectUntouched(seeded);
  });

  it("ignores base64 that does not decode to a payload", async () => {
    // decodes to "not json"
    const seeded = seedHash("#fretless=bm90IGpzb24");
    await expectUntouched(seeded);
  });

  it("rejects a decoded payload with an empty scale text", async () => {
    const seeded = seedHash(shareHashFor({ ...sharedPayload, scaleText: "" }));
    await expectUntouched(seeded);
  });
});

import { computed, ref } from "vue";
import { describe, expect, it } from "vitest";

import type { Note, PitchName, SupportedEDOs } from "../../definitions/types";
import {
  BOARD_LEFT_PAD,
  BOARD_RIGHT_PAD,
  NECK_DEPTH,
  STAGE_TRANSFORM,
  STAGE_VIEWBOX,
  STRING_MARGIN,
  boardToStage,
  fretboardLengthPx,
  stageTransformString,
  useFretboardGeometry,
  width,
  xBoardStart,
  yBoardStart,
} from "../useFretboardGeometry";

const ROOT_HZ = 82.4069; // open low E
const CHROMATIC_FROM_E = [
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
  "C",
  "C#",
  "D",
  "D#",
];

// Minimal stand-in for the temperament store's notesFor(): an equal-step
// ladder starting on the lowest string's root. The geometry math only reads
// pitch and frequency off these notes.
function notesFromRoot(divisions: number): Note[] {
  return Array.from({ length: 3 * divisions + 1 }, (_, step) => ({
    pitch:
      step === 0
        ? "E2"
        : divisions === 12
          ? `${CHROMATIC_FROM_E[step % 12]}${Math.floor(step / 12) + 2}`
          : `E2~${step}`,
    frequency: ROOT_HZ * 2 ** (step / divisions),
  })) as unknown as Note[];
}

const standardTuning = computed(() => ({ string6: "E2" as PitchName }));
const rootNoteByPitch = computed(() => ({ E2: { frequency: ROOT_HZ } }));

function geometryFor(
  divisions: SupportedEDOs,
  stringQuantity: number,
  show12TET = false,
) {
  return useFretboardGeometry(
    ref(divisions),
    ref(stringQuantity),
    ref(show12TET),
    standardTuning,
    rootNoteByPitch,
    notesFromRoot,
  );
}

describe("stage geometry", () => {
  it("projects the nut line onto one stage x, independent of the string", () => {
    const strings = [
      xBoardStart,
      xBoardStart + width / 2,
      xBoardStart + width,
      xBoardStart - STRING_MARGIN,
    ];
    for (const x of strings) {
      expect(boardToStage(x, yBoardStart).x).toBe(
        STAGE_TRANSFORM.x + xBoardStart,
      );
    }
  });

  it("projects the board's top edge onto one stage y, independent of the fret", () => {
    const frets = [
      yBoardStart,
      yBoardStart + fretboardLengthPx / 2,
      yBoardStart + fretboardLengthPx,
    ];
    for (const y of frets) {
      expect(boardToStage(xBoardStart, y).y).toBe(
        yBoardStart + STAGE_TRANSFORM.y,
      );
    }
  });

  it("maps the board rectangle onto a stage rectangle of the rotated dimensions", () => {
    const corners: [number, number][] = [
      [xBoardStart, yBoardStart],
      [xBoardStart + width, yBoardStart],
      [xBoardStart, yBoardStart + fretboardLengthPx],
      [xBoardStart + width, yBoardStart + fretboardLengthPx],
    ];
    const projected = corners.map(([x, y]) => boardToStage(x, y));

    const xs = projected.map((point) => point.x);
    const ys = projected.map((point) => point.y);

    // The rotated board keeps its side lengths, axis-aligned in stage space.
    expect(new Set(xs).size).toBe(2);
    expect(new Set(ys).size).toBe(2);
    expect(Math.max(...xs) - Math.min(...xs)).toBe(fretboardLengthPx);
    expect(Math.max(...ys) - Math.min(...ys)).toBe(width);
  });

  it("fits the padded board plus the neck inside the stage viewBox", () => {
    const paddedCorners: [number, number][] = [
      [xBoardStart - STRING_MARGIN, yBoardStart - BOARD_LEFT_PAD],
      [xBoardStart + width + STRING_MARGIN, yBoardStart - BOARD_LEFT_PAD],
      [
        xBoardStart - STRING_MARGIN,
        yBoardStart + fretboardLengthPx + BOARD_RIGHT_PAD,
      ],
      [
        xBoardStart + width + STRING_MARGIN,
        yBoardStart + fretboardLengthPx + BOARD_RIGHT_PAD,
      ],
    ];
    const projected = paddedCorners.map(([x, y]) => boardToStage(x, y));

    // The neck's side extends beyond the board in dimensional view.
    const stageBottom =
      Math.max(...projected.map((point) => point.y)) + NECK_DEPTH;

    expect(Math.min(...projected.map((point) => point.x))).toBeGreaterThanOrEqual(0);
    expect(Math.min(...projected.map((point) => point.y))).toBeGreaterThanOrEqual(0);
    expect(Math.max(...projected.map((point) => point.x))).toBeLessThanOrEqual(
      STAGE_VIEWBOX.width,
    );
    expect(stageBottom).toBeLessThanOrEqual(STAGE_VIEWBOX.height);
  });

  it("serializes the projection as an SVG transform string", () => {
    expect(stageTransformString).toBe(
      `translate(${STAGE_TRANSFORM.x} ${STAGE_TRANSFORM.y}) rotate(-90 ${xBoardStart} ${yBoardStart})`,
    );
  });
});

describe("useFretboardGeometry", () => {
  it("returns the board constants alongside the computed geometry", () => {
    const geometry = geometryFor(12, 6);

    expect(geometry.xBoardStart.value).toBe(xBoardStart);
    expect(geometry.yBoardStart.value).toBe(yBoardStart);
    expect(geometry.width.value).toBe(width);
    expect(geometry.fretboardLengthPx.value).toBe(fretboardLengthPx);
  });

  it("spans two octaves of frets for the temperament", () => {
    const geometry = geometryFor(12, 6);

    expect(geometry.endingFret.value).toBe(2 * 12);
    expect(geometry.reachableFrets.value).toHaveLength(25);
    expect(geometry.reachableFrets.value[0]).toBe(0);
    expect(geometry.reachableFrets.value.at(-1)).toBe(24);
  });

  it("scales its fret span with the temperament", () => {
    const divisions = ref<SupportedEDOs>(12);
    const geometry = useFretboardGeometry(
      divisions,
      ref(6),
      ref(false),
      standardTuning,
      rootNoteByPitch,
      notesFromRoot,
    );

    expect(geometry.endingFret.value).toBe(24);
    expect(geometry.reachableFrets.value).toHaveLength(25);

    divisions.value = 24;

    expect(geometry.endingFret.value).toBe(48);
    expect(geometry.reachableFrets.value).toHaveLength(49);
    expect(geometry.fretDistances.value).toHaveLength(48);
    expect(geometry.fretSpacingPx.value).toEqual(
      geometry.fretDistances.value.slice(1),
    );
  });

  it("spaces strings evenly across the board width", () => {
    expect(geometryFor(12, 6).stringSpacing.value).toBe(width / 5);
    expect(geometryFor(12, 7).stringSpacing.value).toBe(width / 6);
  });

  it("computes rising fret positions from the tuned root", () => {
    const { lowestStringRootFrequency, fretDistances, fretSpacingPx } =
      geometryFor(12, 6);

    expect(lowestStringRootFrequency.value).toBe(ROOT_HZ);
    expect(fretDistances.value).toHaveLength(2 * 12);
    expect(fretSpacingPx.value).toEqual(fretDistances.value.slice(1));

    const distances = fretDistances.value;
    for (let fret = 1; fret < distances.length; fret += 1) {
      expect(distances[fret]).toBeGreaterThan(distances[fret - 1]);
    }
  });

  it("swaps in fixed 12-TET guides when requested", () => {
    const show12TET = ref(false);
    const geometry = useFretboardGeometry(
      ref<SupportedEDOs>(24),
      ref(6),
      show12TET,
      standardTuning,
      rootNoteByPitch,
      notesFromRoot,
    );

    const twelveTetDots = [3, 5, 7, 9, 12, 15, 17, 19, 21, 24];
    expect(geometry.reachableFrets.value.at(-1)).toBe(48);
    expect(geometry.dottedFrets.value).not.toEqual(twelveTetDots);

    show12TET.value = true;

    expect(geometry.reachableFrets.value).toHaveLength(25);
    expect(geometry.reachableFrets.value.at(-1)).toBe(24);
    expect(geometry.dottedFrets.value).toEqual(twelveTetDots);
    // Fret positions come from the 12-TET ladder, not quarter tones.
    expect(geometry.fretDistances.value).toHaveLength(24);
  });
});

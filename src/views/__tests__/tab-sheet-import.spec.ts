import { flushPromises, mount } from "@vue/test-utils";
import type { VueWrapper } from "@vue/test-utils";
import { createPinia } from "pinia";
import { describe, expect, it, vi } from "vitest";

import TabSheet from "../TabSheet.vue";

// Tone's ESM build cannot load under Node (extensionless internal imports),
// and no audio is played in these tests.
vi.mock("tone", () => ({
  Part: vi.fn(),
  PolySynth: vi.fn(),
  Transport: { start: vi.fn() },
}));

function mountTabSheet() {
  return mount(TabSheet, {
    global: {
      plugins: [createPinia()],
      stubs: { TabChord: true },
    },
  });
}

// Chord cards carry the remove button, whose label embeds the chord id.
const removeLabels = (wrapper: VueWrapper) =>
  wrapper
    .findAll('button[aria-label^="Remove chord"]')
    .map((button) => button.attributes("aria-label"));

async function importJson(wrapper: VueWrapper, text: string) {
  await wrapper.find('button[aria-label="Import chords"]').trigger("click");
  const input = wrapper.find('input[type="file"]');
  const file = new File([text], "chords.json", { type: "application/json" });
  Object.defineProperty(input.element, "files", {
    value: [file],
    configurable: true,
  });
  await input.trigger("change");
  // The FileReader resolves asynchronously.
  await flushPromises();
  await new Promise((resolve) => setTimeout(resolve, 0));
}

describe("TabSheet chord import", () => {
  it("starts with one empty chord card and no error", () => {
    const wrapper = mountTabSheet();

    expect(wrapper.findAll(".chord-card")).toHaveLength(1);
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
  });

  it("keeps existing chords and reports an error for invalid JSON", async () => {
    const wrapper = mountTabSheet();
    const before = removeLabels(wrapper);

    await importJson(wrapper, "{not json");

    expect(removeLabels(wrapper)).toEqual(before);
    expect(wrapper.find('[role="alert"]').exists()).toBe(true);
    expect(wrapper.find('[role="alert"]').text()).toContain(
      "Could not import file",
    );
  });

  it("rejects valid JSON that is not a chord list", async () => {
    const wrapper = mountTabSheet();
    const before = removeLabels(wrapper);

    await importJson(wrapper, JSON.stringify({ id: "not-a-list" }));
    expect(removeLabels(wrapper)).toEqual(before);
    expect(wrapper.find('[role="alert"]').text()).toContain(
      "Could not import file",
    );

    await importJson(wrapper, JSON.stringify([{ frets: 3 }]));
    expect(removeLabels(wrapper)).toEqual(before);
    expect(wrapper.find('[role="alert"]').text()).toContain(
      "Could not import file",
    );

    await importJson(wrapper, JSON.stringify([{ id: 42 }]));
    expect(removeLabels(wrapper)).toEqual(before);
    expect(wrapper.find('[role="alert"]').text()).toContain(
      "Could not import file",
    );
  });

  it("replaces chords with a previously exported list and clears any error", async () => {
    const wrapper = mountTabSheet();
    await importJson(wrapper, "{not json");
    expect(wrapper.find('[role="alert"]').exists()).toBe(true);

    await importJson(
      wrapper,
      JSON.stringify([
        { id: "chord-one", string1: 0, string2: null },
        { id: "an-id-longer-than-eight-chars", string1: 3, string2: 5 },
      ]),
    );

    expect(wrapper.findAll(".chord-card")).toHaveLength(2);
    expect(removeLabels(wrapper)).toEqual([
      "Remove chord chord-on",
      "Remove chord an-id-lo",
    ]);
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
  });

  it("shows the empty state for an empty list", async () => {
    const wrapper = mountTabSheet();

    await importJson(wrapper, "[]");

    expect(wrapper.findAll(".chord-card")).toHaveLength(0);
    expect(wrapper.find(".empty-state").text()).toContain("No chords yet.");
    expect(wrapper.find('[role="alert"]').exists()).toBe(false);
  });

  it("hides the file input after reading the file", async () => {
    const wrapper = mountTabSheet();

    await importJson(wrapper, "{not json");

    expect(wrapper.find('input[type="file"]').exists()).toBe(false);
  });
});

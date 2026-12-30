// A shared fretless link (#fretless=...) carries its payload in the hash,
// which hash routing would treat as an unknown route. Import this module
// before the router: vue-router normalizes the hash to "#/fretless=..."
// during its own import, so the payload must be consumed first.
import { applyFretlessShareHash } from "@/state/fretless";
import { useFretBoardControls } from "@/state/fretboard-controls";

if (applyFretlessShareHash(window.location.hash)) {
  useFretBoardControls().boardMode.value = "fretless";
  history.replaceState(null, "", `${window.location.pathname}${window.location.search}#/`);
}

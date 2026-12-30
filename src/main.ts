import { createApp } from "vue";
import { createPinia } from "pinia";

import "./state/theme";
import App from "./App.vue";
import router from "./router";

import { applyFretlessShareHash } from "@/state/fretless";
import { useFretBoardControls } from "@/state/fretboard-controls";

import "./assets/main.css";

// A shared fretless link (#fretless=...) carries its payload in the hash,
// which hash routing would treat as an unknown route. Consume the payload
// before the first navigation and land on the Fretboard view.
if (applyFretlessShareHash(window.location.hash)) {
  useFretBoardControls().boardMode.value = "fretless";
  history.replaceState(null, "", `${window.location.pathname}${window.location.search}#/`);
}

const app = createApp(App);

app.use(createPinia());
app.use(router);

app.mount("#app");

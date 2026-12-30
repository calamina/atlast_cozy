import { createApp } from "vue";
import { createPinia } from "pinia";

import App from "./App.vue";
import router from "./router";
import { PiniaColada } from "@pinia/colada";
import "./assets/main.css";

const app = createApp(App);

app.use(createPinia());
app.use(PiniaColada, {
  queryOptions: {
    staleTime: 0,
  },
  mutationOptions: {},
  plugins: [],
});
app.use(router);

app.mount("#app");

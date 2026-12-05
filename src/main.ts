import { mountPlayground } from "./playground.ts";

const playground = mountPlayground(document.getElementById("app")!);

if (import.meta.hot) {
  import.meta.hot.dispose(() => playground.destroy());
  import.meta.hot.accept();
}

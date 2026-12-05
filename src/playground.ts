import { mountEditor } from "./editor.ts";
import { clampSplit, codeFromHash, nameFromHash, splitFromHash, toHash } from "./hash.ts";
import { type PresetKey, PRESETS } from "./samples.ts";
import { editorThemeCss, type Skin } from "./theme.ts";

const URL_DELAY = 400;
const COPIED_DELAY = 1400;

export function mountPlayground(root: HTMLElement) {
  const find = <T extends HTMLElement = HTMLElement>(selector: string) =>
    root.querySelector<T>(selector)!;
  const listeners = new AbortController();
  const { signal } = listeners;

  const palette = document.createElement("style");
  palette.textContent = editorThemeCss();
  document.head.append(palette);

  const prefersLight = matchMedia("(prefers-color-scheme: light)");
  const preferred = (): Skin => (prefersLight.matches ? "light" : "dark");
  const skin = preferred();
  root.dataset.skin = skin;
  const mounted = mountEditor(
    find("#source"),
    find("#canvas"),
    find("#search"),
    codeFromHash(location.hash) ?? PRESETS.flowchart,
    skin,
  );
  const { editor } = mounted;

  const help = document.createElement("button");
  help.type = "button";
  help.className = "mw-zoom-btn";
  help.textContent = "?";
  help.title = "Keybindings";
  help.setAttribute("popovertarget", "keys");
  find(".mw-zoom-controls").append(help);
  find("#keys").addEventListener(
    "toggle",
    (e) => {
      const idle = [help, document.body].includes(document.activeElement as HTMLElement);
      if ((e as ToggleEvent).newState === "closed" && idle) find("#canvas").focus();
    },
    { signal },
  );

  const name = find<HTMLInputElement>("#name");
  name.value = nameFromHash(location.hash);
  let split = 0;
  const showSplit = (next: number) => {
    split = next;
    root.style.setProperty("--pg-split", `${split}%`);
  };
  showSplit(splitFromHash(location.hash));
  const writeUrl = () => history.replaceState(null, "", toHash(editor.code, name.value, split));
  let timer: ReturnType<typeof setTimeout> | undefined;
  const queueUrl = () => {
    clearTimeout(timer);
    timer = setTimeout(writeUrl, URL_DELAY);
  };
  editor.on("change", queueUrl);
  name.addEventListener("input", queueUrl, { signal });
  name.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Enter" || e.key === "Escape") find("#canvas").focus();
    },
    { signal },
  );
  addEventListener(
    "hashchange",
    () => {
      const incoming = codeFromHash(location.hash);
      if (incoming === null) return;
      name.value = nameFromHash(location.hash);
      showSplit(splitFromHash(location.hash));
      editor.setCode(incoming, "api");
    },
    { signal },
  );

  const divider = find("#divider");
  divider.addEventListener(
    "pointerdown",
    (e) => {
      e.preventDefault();
      divider.setPointerCapture(e.pointerId);
    },
    { signal },
  );
  divider.addEventListener(
    "pointermove",
    (e) => {
      if (!divider.hasPointerCapture(e.pointerId)) return;
      const grid = divider.parentElement!.getBoundingClientRect();
      showSplit(clampSplit(((e.clientX - grid.left) / grid.width) * 100));
      queueUrl();
    },
    { signal },
  );

  function copies(selector: string, text: () => string) {
    const button = find(selector);
    button.addEventListener(
      "click",
      async () => {
        await navigator.clipboard.writeText(text());
        button.toggleAttribute("data-copied", true);
        setTimeout(() => button.removeAttribute("data-copied"), COPIED_DELAY);
      },
      { signal },
    );
  }
  copies("#copy", () => editor.code);
  copies("#share", () => {
    writeUrl();
    return location.href;
  });

  prefersLight.addEventListener(
    "change",
    () => {
      root.dataset.skin = preferred();
      mounted.setSkin(preferred());
    },
    { signal },
  );

  const samples = find<HTMLButtonElement>("#samples");
  const menu = find("#samples-menu");
  const showMenu = (open: boolean) => {
    menu.hidden = !open;
    samples.setAttribute("aria-expanded", String(open));
  };
  samples.addEventListener("click", () => showMenu(Boolean(menu.hidden)), { signal });
  menu.addEventListener(
    "click",
    (e) => {
      const key = (e.target as HTMLElement).dataset.sample as PresetKey | undefined;
      if (!key) return;
      editor.setCode(PRESETS[key], "api");
      showMenu(false);
      samples.focus();
    },
    { signal },
  );
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (!samples.parentElement!.contains(e.target as Node)) showMenu(false);
    },
    { signal },
  );
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key !== "Escape" || menu.hidden) return;
      showMenu(false);
      samples.focus();
    },
    { signal },
  );

  return {
    destroy() {
      clearTimeout(timer);
      listeners.abort();
      mounted.destroy();
      palette.remove();
    },
  };
}

import { actionKeys, CHOICE_KEYS } from "./menu.ts";

export function createMenu(canvas: HTMLElement) {
  let popover: HTMLElement | null = null;

  const actions = () => [...popover!.querySelectorAll<HTMLElement>(":scope > .mw-popover-btn")];
  const choices = () => [...popover!.querySelectorAll<HTMLElement>(".mw-popover-cell")];
  const panel = () => popover!.querySelector(".mw-popover-panel");

  function label() {
    const open = panel();
    const keys = actionKeys(actions().map((b) => b.title));
    actions().forEach((button, i) => {
      if (open) delete button.dataset.key;
      else button.dataset.key = keys[i];
    });
    choices().forEach((cell, i) => (cell.dataset.key = CHOICE_KEYS[i]));
  }

  function close() {
    for (const element of popover?.querySelectorAll<HTMLElement>("[data-key]") ?? [])
      delete element.dataset.key;
    popover = null;
  }

  return {
    get active() {
      return popover?.isConnected ?? false;
    },
    open() {
      popover = canvas.querySelector<HTMLElement>(".mw-popover");
      if (popover) label();
      return popover !== null;
    },
    press(key: string) {
      if (key === "Escape") {
        if (!panel()) return close();
        popover!.querySelector<HTMLElement>(".mw-popover-btn.has-panel")!.click();
        return label();
      }
      const target = (panel() ? choices() : actions()).find((e) => e.dataset.key === key);
      if (!target) return;
      const opens = target.classList.contains("has-panel");
      target.click();
      if (opens) label();
      else close();
    },
  };
}

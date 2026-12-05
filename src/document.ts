import { MermaidWysiwygEditor } from "@visimer/core";

export class Editor extends MermaidWysiwygEditor {
  override deleteEntities(
    ...[ids, origin = "canvas"]: Parameters<MermaidWysiwygEditor["deleteEntities"]>
  ) {
    const ended = this.code.endsWith("\n");
    const scratch = new MermaidWysiwygEditor({ code: ended ? this.code : `${this.code}\n` });
    scratch.deleteEntities(ids);
    this.setCode(ended ? scratch.code : scratch.code.replace(/\n$/, ""), origin);
  }
}

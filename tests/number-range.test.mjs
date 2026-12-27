import { activate } from "../src/main";

describe("number range prompts", () => {
  let commands, config, panel, inserted;
  const editor = {
    selectedText: "",
    selectedRanges: [{}],
    edit: (edit) => edit({ replace: (_, text) => inserted.push(text) }),
  };

  beforeEach(() => {
    commands = new Map();
    config = new Map([
      ["random.defaultNumberRange", "4,4"],
      ["random.floatDecimalPlaces", 2],
    ]);
    panel = null;
    inserted = [];
    globalThis.nova = {
      commands: { register: (id, run) => commands.set(id, run) },
      config,
      localize: (text) => text,
      workspace: {
        showInputPanel: (_, options, reply) => {
          panel = { ...options, reply };
        },
      },
    };
    activate();
  });

  afterEach(() => {
    delete globalThis.nova;
  });

  it("prefills the most recent range separately for each number command", () => {
    for (const id of ["random.numberInt", "random.numberFloat", "random.numberBinary"]) {
      const run = commands.get(id);
      run(editor);
      expect(panel.value).toBe(null);
      expect(panel.placeholder).toBe("4,4");
      panel.reply("1, 10");
      run(editor);
      expect(panel.value).toBe("1, 10");
      panel.reply("2, 20");
      run(editor);
      expect(panel.value).toBe("2, 20");
    }
  });

  it("leaves the text and the previous range alone on cancel", () => {
    const run = commands.get("random.numberInt");
    run(editor);
    panel.reply("7,7");
    run(editor);
    panel.reply(null);
    run(editor);
    expect(inserted).toEqual(["7"]);
    expect(panel.value).toBe("7,7");
  });

  it("keeps the configured default for empty input and disabled prompts", () => {
    const run = commands.get("random.numberInt");
    run(editor);
    panel.reply("7,7");
    run(editor);
    panel.reply("");
    run(editor);
    expect(panel.value).toBe("7,7");
    panel = null;
    config.set("random.disableNumberRangePrompt", true);
    run(editor);
    expect(panel).toBe(null);
    expect(inserted).toEqual(["7", "4", "4"]);
  });
});

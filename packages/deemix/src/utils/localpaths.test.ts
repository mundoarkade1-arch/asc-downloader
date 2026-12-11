import fs from "fs";
import { tmpdir } from "os";
import { join } from "path";
import { expect, test, vi } from "vitest";

test("copia a pasta antiga deemix para asc-downloader sem apagá-la", async () => {
	const base = fs.mkdtempSync(join(tmpdir(), "asc-"));
	fs.mkdirSync(join(base, "deemix"));
	fs.writeFileSync(join(base, "deemix", ".arl"), "teste");
	vi.stubEnv("XDG_CONFIG_HOME", base);
	vi.stubEnv("APPDATA", base);
	vi.resetModules();
	await import("./core.js"); // evita o import circular core <-> localpaths
	const { getConfigFolder } = await import("./localpaths.js");

	const dir = getConfigFolder();

	expect(dir).toBe(join(base, "asc-downloader") + "/");
	expect(fs.readFileSync(join(dir, ".arl"), "utf8")).toBe("teste");
	expect(fs.existsSync(join(base, "deemix", ".arl"))).toBe(true);
});

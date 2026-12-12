import { mkdtempSync, mkdirSync, writeFileSync, symlinkSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, expect, test } from "vitest";
import { isAudioName, listLibrary, resolveInside } from "./externalLibrary.js";

let base = "";
let root = "";
let fora = "";

beforeAll(() => {
	base = mkdtempSync(join(tmpdir(), "asc-lib-"));
	root = join(base, "musicas");
	fora = join(base, "fora");
	mkdirSync(join(root, "Top Hits"), { recursive: true });
	mkdirSync(fora);
	writeFileSync(join(root, "solta.mp3"), "aaa");
	writeFileSync(join(root, "Top Hits", "A - B.flac"), "bbbb");
	writeFileSync(join(root, "Top Hits", "capa.jpg"), "x");
	writeFileSync(join(root, "Top Hits", "notas.txt"), "x");
	writeFileSync(join(fora, "segredo.mp3"), "segredo");
	try {
		symlinkSync(fora, join(root, "atalho"), "dir");
		symlinkSync(join(fora, "segredo.mp3"), join(root, "Top Hits", "link.mp3"));
	} catch {
		// sem permissão para criar symlink neste sistema: os testes de symlink ainda passam (nada a achar)
	}
});

afterAll(() => rmSync(base, { recursive: true, force: true }));

test("reconhece só música pelo nome", () => {
	expect(isAudioName("a.MP3")).toBe(true);
	expect(isAudioName("a.jpg")).toBe(false);
	expect(isAudioName(".mp3")).toBe(false);
	expect(isAudioName("semextensao")).toBe(false);
});

test("lista só músicas e não segue atalhos", async () => {
	const lib = await listLibrary(root);
	expect(lib.truncated).toBe(false);
	expect(lib.folders.map((f) => f.path)).toEqual(["", "Top Hits"]);
	expect(lib.folders[0].files.map((f) => f.name)).toEqual(["solta.mp3"]);
	expect(lib.folders[1].files.map((f) => f.name)).toEqual(["A - B.flac"]);
	expect(lib.folders[1].files[0].size).toBe(4);
});

test("pasta que não existe devolve lista vazia", async () => {
	const lib = await listLibrary(join(base, "nao-existe"));
	expect(lib.folders).toEqual([]);
});

test("resolve música válida dentro da pasta", async () => {
	expect(await resolveInside(root, "Top Hits/A - B.flac")).not.toBeNull();
	expect(await resolveInside(root, "solta.mp3")).not.toBeNull();
});

test("recusa caminhos perigosos", async () => {
	for (const ruim of [
		"../fora/segredo.mp3",
		"Top Hits/../../fora/segredo.mp3",
		"/etc/passwd",
		"C:/Windows/x.mp3",
		"Top Hits\\A - B.flac",
		"Top Hits//A - B.flac",
		"./solta.mp3",
		"Top Hits/capa.jpg",
		"Top Hits/notas.txt",
		"",
		"solta.mp3\0.jpg",
		42,
		undefined,
	]) {
		expect(await resolveInside(root, ruim)).toBeNull();
	}
});

test("recusa atalho que aponta para fora da pasta", async () => {
	expect(await resolveInside(root, "Top Hits/link.mp3")).toBeNull();
	expect(await resolveInside(root, "atalho/segredo.mp3")).toBeNull();
});

test("arquivo que não existe devolve null", async () => {
	expect(await resolveInside(root, "Top Hits/nada.mp3")).toBeNull();
});

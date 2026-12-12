import { promises as fs } from "node:fs";
import { join, sep } from "node:path";

// Só estas extensões saem da pasta de downloads (as mesmas que o site Gerenciador de Músicas lê).
export const AUDIO_EXT = new Set([
	"mp3",
	"m4a",
	"flac",
	"wav",
	"ogg",
	"wma",
	"aac",
	"opus",
	"m4b",
	"aif",
	"aiff",
	"ape",
	"wv",
	"mka",
]);

const MAX_DEPTH = 4;
const MAX_FILES = 100_000;

export interface LibraryFile {
	name: string;
	size: number;
	mtime: number;
}

export interface LibraryFolder {
	// Caminho relativo à pasta de downloads, com "/" (vazio = a própria pasta).
	path: string;
	files: LibraryFile[];
}

export interface Library {
	folders: LibraryFolder[];
	truncated: boolean;
}

export function isAudioName(name: string): boolean {
	const i = name.lastIndexOf(".");
	return i > 0 && AUDIO_EXT.has(name.slice(i + 1).toLowerCase());
}

// Lista só as músicas da pasta de downloads. Não segue atalhos (symlinks) e tem limite de profundidade e de arquivos.
export async function listLibrary(root: string): Promise<Library> {
	const folders: LibraryFolder[] = [];
	let total = 0;
	let truncated = false;

	async function walk(abs: string, rel: string, depth: number): Promise<void> {
		let entries;
		try {
			entries = await fs.readdir(abs, { withFileTypes: true });
		} catch {
			return; // pasta sem permissão: pula e continua
		}
		const files: LibraryFile[] = [];
		for (const entry of entries) {
			if (entry.isSymbolicLink()) continue;
			if (entry.isDirectory()) {
				if (depth < MAX_DEPTH) {
					await walk(join(abs, entry.name), rel ? `${rel}/${entry.name}` : entry.name, depth + 1);
				}
				continue;
			}
			if (!entry.isFile() || !isAudioName(entry.name)) continue;
			if (total >= MAX_FILES) {
				truncated = true;
				continue;
			}
			try {
				const st = await fs.stat(join(abs, entry.name));
				files.push({ name: entry.name, size: st.size, mtime: Math.round(st.mtimeMs) });
				total++;
			} catch {
				// arquivo sumiu no meio da leitura: ignora
			}
		}
		if (files.length) folders.push({ path: rel, files });
	}

	await walk(root, "", 0);
	folders.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
	return { folders, truncated };
}

// Resolve um caminho relativo pedido pelo site para um arquivo de música DENTRO da pasta de downloads.
// Devolve o caminho completo, ou null se for inválido, fora da pasta ou não for música.
export async function resolveInside(root: string, rel: unknown): Promise<string | null> {
	if (typeof rel !== "string" || rel.length === 0 || rel.length > 1000) return null;
	if (rel.includes("\0") || rel.includes("\\") || rel.startsWith("/") || /^[a-zA-Z]:/.test(rel)) return null;
	const parts = rel.split("/");
	if (parts.some((p) => p === "" || p === "." || p === "..")) return null;
	if (!isAudioName(parts[parts.length - 1])) return null;
	try {
		const rootReal = await fs.realpath(root);
		const fileReal = await fs.realpath(join(rootReal, ...parts));
		if (!fileReal.startsWith(rootReal + sep)) return null;
		const st = await fs.stat(fileReal);
		return st.isFile() ? fileReal : null;
	} catch {
		return null;
	}
}

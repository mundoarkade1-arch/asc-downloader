import { expect, test, vi } from "vitest";
import { externalCors } from "./externalCors.js";

function run(path: string, origin?: string, method = "GET") {
	const res: any = { set: vi.fn(), status: vi.fn().mockReturnThis(), send: vi.fn(), sendStatus: vi.fn() };
	const next = vi.fn();
	externalCors({ path, method, headers: { origin } } as any, res, next);
	return { res, next };
}

test("libera só o site do gerenciador", () => {
	const ok = run("/api/external/status", "https://mundoarkade1-arch.github.io");
	expect(ok.next).toHaveBeenCalled();
	const ruim = run("/api/external/status", "https://outro-site.com");
	expect(ruim.next).not.toHaveBeenCalled();
	expect(ruim.res.status).toHaveBeenCalledWith(403);
	expect(run("/api/external/status").res.status).toHaveBeenCalledWith(403);
});

test("não mexe nas outras rotas e responde o preflight", () => {
	expect(run("/api/connect", "https://outro-site.com").next).toHaveBeenCalled();
	const pre = run("/api/external/addToQueue", "https://mundoarkade1-arch.github.io", "OPTIONS");
	expect(pre.res.sendStatus).toHaveBeenCalledWith(204);
});

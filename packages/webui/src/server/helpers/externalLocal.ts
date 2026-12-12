import type { Request, Response } from "express";

const LOOPBACK = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);
const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\]):\d+$/;

// O servidor do app escuta em 0.0.0.0 (como no deemix original). As rotas que entregam arquivos do
// computador só valem para quem está NESTE computador: o Origin pode ser falsificado por outro
// aparelho da rede, mas o endereço de origem da conexão não.
// O cabeçalho Host também precisa ser local (protege contra DNS rebinding).
export function isLocalRequest(req: Pick<Request, "socket" | "headers">): boolean {
	const addr = req.socket?.remoteAddress;
	if (!addr || !LOOPBACK.has(addr)) return false;
	const host = req.headers?.host;
	return typeof host === "string" && LOCAL_HOST.test(host);
}

export function requireLocal(req: Request, res: Response): boolean {
	if (isLocalRequest(req)) return true;
	res.status(403).send({ result: false, errid: "LocalOnly" });
	return false;
}

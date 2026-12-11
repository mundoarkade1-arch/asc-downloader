import type { RequestHandler } from "express";

// Só este site pode falar com /api/external/*. O navegador sempre manda o Origin e outro site não consegue falsificá-lo.
const ALLOWED_ORIGINS = ["https://mundoarkade1-arch.github.io"];

export const externalCors: RequestHandler = (req, res, next) => {
	if (!req.path.includes("/api/external/")) return next();

	const origin = req.headers.origin;
	if (!origin || !ALLOWED_ORIGINS.includes(origin)) {
		res.status(403).send({ result: false, errid: "OriginNotAllowed" });
		return;
	}

	res.set({
		"Access-Control-Allow-Origin": origin,
		Vary: "Origin",
		"Access-Control-Allow-Methods": "GET, POST, OPTIONS",
		"Access-Control-Allow-Headers": "Content-Type",
		// O Chrome pede isso quando um site da internet fala com localhost.
		"Access-Control-Allow-Private-Network": "true",
	});
	if (req.method === "OPTIONS") {
		res.sendStatus(204);
		return;
	}
	next();
};

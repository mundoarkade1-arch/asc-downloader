import { sessionDZ } from "../../../deemixApp.js";
import { logger } from "../../../helpers/logger.js";
import { type ApiHandler } from "../../../types.js";

const path: ApiHandler["path"] = "/external/addToQueue";

// Só links de música, álbum ou playlist do Deezer (o site só manda isso).
const DEEZER_LINK = /^https:\/\/(www\.)?deezer\.com\/(\w\w\/)?(track|album|playlist)\/\d+$/;
const MAX_LINKS = 200;

const handler: ApiHandler["handler"] = async (req, res) => {
	const urls: unknown = req.body?.urls;
	if (
		!Array.isArray(urls) ||
		urls.length === 0 ||
		urls.length > MAX_LINKS ||
		!urls.every((u) => typeof u === "string" && DEEZER_LINK.test(u))
	) {
		res.status(400).send({ result: false, errid: "InvalidLinks" });
		return;
	}

	// Usa a conta que já está logada na janela do app (o ARL nunca passa por aqui).
	const dz = Object.values(sessionDZ).find((d) => d.loggedIn);
	if (!dz) {
		res.send({ result: false, errid: "NotLoggedIn" });
		return;
	}

	// Nome da pasta da playlist: só o nome, sem caminho.
	const folder =
		typeof req.body.folder === "string"
			? req.body.folder.replace(/[\\/:*?"<>|]/g, "_").replace(/^\.+/, "").trim().slice(0, 100)
			: "";

	const deemix = req.app.get("deemix");
	const bitrate = Number(deemix.getSettings().settings.maxBitrate);

	try {
		await deemix.addToQueue(dz, urls, bitrate, false, folder || undefined);
	} catch (e: any) {
		logger.error(e);
		res.send({ result: false, errid: e.name ?? "Error" });
		return;
	}
	res.send({ result: true, added: urls.length });
};

const apiHandler: ApiHandler = { path, handler };

export default apiHandler;

import { listLibrary } from "../../../helpers/externalLibrary.js";
import { requireLocal } from "../../../helpers/externalLocal.js";
import { logger } from "../../../helpers/logger.js";
import { type ApiHandler } from "../../../types.js";

const path: ApiHandler["path"] = "/external/library";

// Lista as músicas da pasta de downloads do app (só nomes, tamanhos e datas; nunca o caminho completo).
const handler: ApiHandler["handler"] = async (req, res) => {
	if (!requireLocal(req, res)) return;
	const root: unknown = req.app.get("deemix").getSettings().settings.downloadLocation;
	if (typeof root !== "string" || !root) {
		res.send({ result: false, errid: "NoDownloadFolder" });
		return;
	}
	try {
		const library = await listLibrary(root);
		res.set("Cache-Control", "no-store");
		res.send({ result: true, ...library });
	} catch (e: any) {
		logger.error(e);
		res.send({ result: false, errid: "ReadFailed" });
	}
};

const apiHandler: ApiHandler = { path, handler };

export default apiHandler;

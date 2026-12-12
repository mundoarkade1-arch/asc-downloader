import { resolveInside } from "../../../helpers/externalLibrary.js";
import { requireLocal } from "../../../helpers/externalLocal.js";
import { type ApiHandler } from "../../../types.js";

const path: ApiHandler["path"] = "/external/file";

// Entrega UMA música da pasta de downloads (o site precisa dos bytes para subir ao Drive).
const handler: ApiHandler["handler"] = async (req, res) => {
	if (!requireLocal(req, res)) return;
	const root: unknown = req.app.get("deemix").getSettings().settings.downloadLocation;
	if (typeof root !== "string" || !root) {
		res.status(404).send({ result: false, errid: "NoDownloadFolder" });
		return;
	}
	const file = await resolveInside(root, req.query?.path);
	if (!file) {
		res.status(404).send({ result: false, errid: "FileNotFound" });
		return;
	}
	res.set("Cache-Control", "no-store");
	res.sendFile(file, { dotfiles: "deny" }, (err) => {
		if (err && !res.headersSent) res.status(500).send({ result: false, errid: "ReadFailed" });
	});
};

const apiHandler: ApiHandler = { path, handler };

export default apiHandler;

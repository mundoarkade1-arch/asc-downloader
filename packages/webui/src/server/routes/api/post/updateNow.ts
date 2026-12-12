import { spawn } from "child_process";
import fs from "fs";
import got from "got";
import { tmpdir } from "os";
import { join } from "path";
import { pipeline } from "stream/promises";
import { isLocalRequest } from "../../../helpers/localRequest.js";
import { logger } from "../../../helpers/logger.js";
import { GUI_VERSION } from "../../../helpers/versions.js";
import type { ApiHandler } from "../../../types.js";

const path: ApiHandler["path"] = "/updateNow";

// Sempre o instalador da última release do próprio ASC Downloader.
const SETUP_URL =
	"https://github.com/mundoarkade1-arch/asc-downloader/releases/latest/download/ASC-Downloader-Setup.exe";

const handler: ApiHandler["handler"] = async (req, res) => {
	if (!isLocalRequest(req.socket.remoteAddress, req.headers.origin)) {
		res.status(403).send({ result: false, errid: "NotLocal" });
		return;
	}
	if (!GUI_VERSION || process.platform !== "win32") {
		res.send({ result: false, errid: "NotSupported" });
		return;
	}

	const deemix = req.app.get("deemix");
	await deemix.getLatestVersion(true);
	if (!deemix.isUpdateAvailable()) {
		res.send({ result: false, errid: "NoUpdate" });
		return;
	}
	// Fechar o app no meio de um download perderia a fila.
	if (deemix.currentJob !== null || deemix.queueOrder.length > 0) {
		res.send({ result: false, errid: "Busy" });
		return;
	}

	const file = join(tmpdir(), "ASC-Downloader-Setup.exe");
	try {
		await pipeline(got.stream(SETUP_URL), fs.createWriteStream(file));
		const head = Buffer.alloc(2);
		const fd = fs.openSync(file, "r");
		fs.readSync(fd, head, 0, 2, 0);
		fs.closeSync(fd);
		// Um .exe de verdade começa com "MZ" e tem vários MB.
		if (head.toString() !== "MZ" || fs.statSync(file).size < 5_000_000)
			throw new Error("Arquivo baixado não parece o instalador");
	} catch (e) {
		logger.error(e);
		res.send({ result: false, errid: "DownloadFailed" });
		return;
	}

	res.send({ result: true });
	// O instalador troca os arquivos do app, então o app precisa fechar; ele abre de novo ao terminar.
	spawn(file, [], { detached: true, stdio: "ignore" }).unref();
	setTimeout(() => process.exit(0), 1000);
};

const apiHandler: ApiHandler = { path, handler };

export default apiHandler;

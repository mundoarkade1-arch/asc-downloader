import { sessionDZ } from "../../../deemixApp.js";
import { type ApiHandler } from "../../../types.js";

const path: ApiHandler["path"] = "/external/status";

const handler: ApiHandler["handler"] = (req, res) => {
	const loggedIn = Object.values(sessionDZ).some((d) => d.loggedIn);
	const items = Object.values<any>(req.app.get("deemix").getQueue().queue);
	const pending = items.filter(
		(i) => (i.downloaded ?? 0) + (i.failed ?? 0) < (i.size ?? 0)
	).length;
	const failed = items.reduce((n, i) => n + (i.failed ?? 0), 0);
	res.send({ app: "asc-downloader", loggedIn, pending, failed });
};

const apiHandler: ApiHandler = { path, handler };

export default apiHandler;

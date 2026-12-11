import { sessionDZ } from "../../../deemixApp.js";
import { type ApiHandler } from "../../../types.js";

const path: ApiHandler["path"] = "/external/status";

const handler: ApiHandler["handler"] = (req, res) => {
	const loggedIn = Object.values(sessionDZ).some((d) => d.loggedIn);
	const items = Object.values<any>(req.app.get("deemix").getQueue().queue);
	const pending = items.filter((i) =>
		["inQueue", "downloading"].includes(i.status)
	).length;
	const failed = items.filter((i) =>
		["failed", "withErrors"].includes(i.status)
	).length;
	res.send({ app: "asc-downloader", loggedIn, pending, failed });
};

const apiHandler: ApiHandler = { path, handler };

export default apiHandler;

import { expect, test } from "vitest";
import { isLocalRequest } from "./localRequest.js";

test("aceita só este computador e a janela do app", () => {
	expect(isLocalRequest("127.0.0.1", "http://localhost:6595")).toBe(true);
	expect(isLocalRequest("::1")).toBe(true);
	expect(isLocalRequest("192.168.0.9", "http://localhost:6595")).toBe(false);
	expect(isLocalRequest("127.0.0.1", "https://site-ruim.com")).toBe(false);
	expect(isLocalRequest(undefined)).toBe(false);
});

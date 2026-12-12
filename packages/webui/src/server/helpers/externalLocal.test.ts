import { expect, test } from "vitest";
import { isLocalRequest } from "./externalLocal.js";

function req(addr: string | undefined, host: string | undefined) {
	return { socket: { remoteAddress: addr }, headers: { host } } as any;
}

test("aceita só conexão deste computador", () => {
	expect(isLocalRequest(req("127.0.0.1", "localhost:6595"))).toBe(true);
	expect(isLocalRequest(req("::1", "[::1]:6595"))).toBe(true);
	expect(isLocalRequest(req("::ffff:127.0.0.1", "127.0.0.1:6595"))).toBe(true);
});

test("recusa outro aparelho da rede, mesmo com Host local", () => {
	expect(isLocalRequest(req("192.168.0.20", "localhost:6595"))).toBe(false);
	expect(isLocalRequest(req(undefined, "localhost:6595"))).toBe(false);
});

test("recusa Host que não é local (DNS rebinding)", () => {
	expect(isLocalRequest(req("127.0.0.1", "evil.com:6595"))).toBe(false);
	expect(isLocalRequest(req("127.0.0.1", "localhost.evil.com:6595"))).toBe(false);
	expect(isLocalRequest(req("127.0.0.1", undefined))).toBe(false);
});

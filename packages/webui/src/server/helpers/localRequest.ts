// Só a janela do próprio app pode pedir a atualização: o pedido tem que vir deste computador
// e, se vier de um navegador, do endereço local (um site da internet sempre manda outro Origin).
const LOCAL_IPS = ["127.0.0.1", "::1", "::ffff:127.0.0.1"];
const LOCAL_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

export function isLocalRequest(remoteAddress?: string, origin?: string): boolean {
	if (!remoteAddress || !LOCAL_IPS.includes(remoteAddress)) return false;
	return origin === undefined || LOCAL_ORIGIN.test(origin);
}

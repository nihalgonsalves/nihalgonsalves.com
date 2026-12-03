import { tryGetContext } from "hono/context-storage";
import type { SecureHeadersVariables } from "hono/secure-headers";
import { unstable_setNonce as setNonce, type HandlerInterceptor } from "waku/router/server";

// Pass Hono's CSP nonce (src/middleware/csp.ts) to Waku's inline scripts
const nonceInterceptor: HandlerInterceptor = (next) => {
	const nonce = tryGetContext<{ Variables: SecureHeadersVariables }>()?.get("secureHeadersNonce");
	if (nonce !== undefined) {
		setNonce(nonce);
	}
	return next();
};

export default nonceInterceptor;

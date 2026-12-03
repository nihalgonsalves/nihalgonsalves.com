const CF_INSIGHTS = "https://static.cloudflareinsights.com";

/**
 * Document CSP:
 * - per-request nonce (src/middleware/csp.ts)
 * - build-time hashes for prerendered pages (plugins/csp-hashes.ts)
 *
 * React dev needs unsafe-eval (and therefore no trusted-types)
 */
export const documentCsp = <T>(dev: boolean, inlineScripts: readonly T[]) => ({
	defaultSrc: ["'self'"],
	scriptSrc: [...inlineScripts, "'self'", CF_INSIGHTS, ...(dev ? ["'unsafe-eval'"] : [])],
	styleSrc: ["'self'", ...(dev ? ["'unsafe-inline'"] : [])],
	imgSrc: ["'self'", "https://nihalgonsalv.es", "data:"],
	connectSrc: ["'self'"],
	objectSrc: ["'none'"],
	baseUri: ["'none'"],
	formAction: ["'self'"],
	frameAncestors: ["'none'"],
	...(dev ? {} : { requireTrustedTypesFor: ["'script'"], trustedTypes: ["'none'"] }),
});

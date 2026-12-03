import type { MiddlewareHandler } from "hono";
import { NONCE, secureHeaders } from "hono/secure-headers";

import { documentCsp } from "../csp";

const DEV = import.meta.env.DEV;

// Keep in sync with public/_headers
const NON_DOCUMENT_CSP = "default-src 'none'; frame-ancestors 'none'; sandbox";

/**
 * Worker responses only
 * Static files (incl. prerendered pages) use public/_headers
 * https://waku.gg/guides/csp
 */
const cspMiddleware = (): MiddlewareHandler => {
	const secure = secureHeaders({
		contentSecurityPolicy: documentCsp(DEV, [NONCE]),
		// Keep in sync with public/_headers (/*)
		permissionsPolicy: {
			accelerometer: false,
			autoplay: false,
			browsingTopics: false,
			camera: false,
			displayCapture: false,
			encryptedMedia: false,
			fullscreen: false,
			geolocation: false,
			gyroscope: false,
			hid: false,
			idleDetection: false,
			localFonts: false,
			magnetometer: false,
			microphone: false,
			midi: false,
			payment: false,
			pictureInPicture: false,
			publickeyCredentialsGet: false,
			screenWakeLock: false,
			serial: false,
			usb: false,
			xrSpatialTracking: false,
		},
		crossOriginEmbedderPolicy: "credentialless",
		crossOriginResourcePolicy: "same-origin",
		crossOriginOpenerPolicy: "same-origin",
		originAgentCluster: "?1",
		xContentTypeOptions: "nosniff",
		referrerPolicy: "strict-origin-when-cross-origin",
		strictTransportSecurity: "max-age=63072000; includeSubDomains",
		xFrameOptions: "DENY",
	});

	return async (c, next) => {
		await secure(c, next);
		// Non-HTML (RSC payloads, API routes) only matters if opened directly
		if (c.res.headers.get("content-type")?.startsWith("text/html") !== true) {
			c.header("Content-Security-Policy", NON_DOCUMENT_CSP);
		}
		// Keep in sync with public/_headers
		if (c.req.path.startsWith("/RSC/")) {
			c.header("X-Robots-Tag", "noindex");
		}
	};
};

export default cspMiddleware;

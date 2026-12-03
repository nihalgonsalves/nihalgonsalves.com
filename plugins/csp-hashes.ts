import { createHash } from "node:crypto";
import { glob, readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

import type { Plugin } from "vite";

import { documentCsp } from "../src/csp";

// Script bodies can't contain a literal </script>, so this can't over-match
const INLINE_SCRIPT = /<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/gu;

const HEAD_START = /<head>(?:<meta charSet="utf-8"\/>)?/iu;

const sha256 = (body: string) => `'sha256-${createHash("sha256").update(body).digest("base64")}'`;

const serialize = (directives: Record<string, readonly string[]>) =>
	Object.entries(directives)
		.map(([key, values]) =>
			[key.replaceAll(/[A-Z]/gu, (c) => `-${c.toLowerCase()}`), ...values].join(" "),
		)
		.join("; ");

/**
 * Prerendered pages can't get a per-request nonce, so allow their inline
 * scripts by hash in a <meta> CSP. frame-ancestors is ignored in <meta>,
 * so public/_headers sends it.
 */
export const cspHashes = (): Plugin => ({
	name: "csp-hashes",
	apply: "build",
	buildApp: {
		// after Waku's static generation
		order: "post",
		async handler(builder) {
			const root = pathToFileURL(`${builder.config.root}/`);
			const outDir = new URL(`${builder.environments["client"]!.config.build.outDir}/`, root);
			for await (const file of glob("**/*.html", { cwd: outDir })) {
				const filePath = new URL(file, outDir);
				const html = await readFile(filePath, "utf8");
				const hashes = Array.from(html.matchAll(INLINE_SCRIPT), ([, body = ""]) => sha256(body));
				const { frameAncestors: _, ...directives } = documentCsp(false, hashes);
				const meta = `<meta http-equiv="Content-Security-Policy" content="${serialize(directives)}">`;
				if (!HEAD_START.test(html)) {
					throw new Error(`csp-hashes: no <head> in ${file}`);
				}
				// before any <script> so it covers them, after charset (must be in the first 1024 bytes)
				await writeFile(
					filePath,
					html.replace(HEAD_START, (m) => m + meta),
				);
			}
		},
	},
});

import { cloudflare } from "@cloudflare/vite-plugin";
import mdx from "@mdx-js/rollup";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "waku/config";

import { cspHashes } from "./plugins/csp-hashes";

export default defineConfig({
	vite: {
		plugins: [
			{ enforce: "pre", ...mdx() },
			react({ compiler: true, include: /\.(mdx|[jt]sx?)$/u }),
			cloudflare({
				viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
				inspectorPort: false,
			}),
			tailwindcss(),
			cspHashes(),
		],
	},
});

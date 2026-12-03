import { contextStorage } from "hono/context-storage";
import { fsRouter } from "waku";
import adapter from "waku/adapters/cloudflare";

export default adapter(fsRouter(import.meta.glob("./pages/**/*.{tsx,ts,mdx}")), {
	// for tryGetContext() in _interceptors/nonce.ts
	middlewareFns: [contextStorage],
	middlewareModules: import.meta.glob("./middleware/*.ts"),
});

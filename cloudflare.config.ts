import { defineConfig } from "cf/config";

export default defineConfig({
  accountId: "2b3eaa35011cad88c139bf25024107db",
  worker: {
    name: "str8-docs",
    compatibilityDate: "2026-11-27",
    domains: ["docs.str8sec.id"],
    assets: {
      notFoundHandling: "404-page",
    },
  },
});

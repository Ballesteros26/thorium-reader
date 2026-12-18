import "reflect-metadata"; // 必须第一行

import * as fs from "node:fs";
import * as path from "node:path";
import { TaJsonSerialize } from "@r2-lcp-js/serializable";
import { setLcpNativePluginPath } from "@r2-lcp-js/parser/epub/lcp";
import { PublicationParsePromise } from "@r2-shared-js/parser/publication-parser";
import {
    initGlobalConverters_GENERIC,
    initGlobalConverters_SHARED,
} from "../src/r2-xxx-js/r2-shared-js/init-globals";
import { initGlobalConverters_OPDS } from "../src/r2-xxx-js/r2-opds-js/opds/init-globals";

// 与 src/main.ts:67-69 顺序一致
initGlobalConverters_OPDS();
initGlobalConverters_SHARED();
initGlobalConverters_GENERIC();

setLcpNativePluginPath(path.join(process.cwd(), "external-assets", "lcp.node"));

const filePath = process.argv[2];
const outPath = process.argv[3] || "manifest-desktop.json";

if (!filePath || !fs.existsSync(filePath)) {
    console.error("用法: ts-node -r tsconfig-paths/register scripts/dump-manifest.ts <epub> [out.json]");
    process.exit(1);
}

(async () => {
    const publication = await PublicationParsePromise(path.resolve(filePath));
    const manifestJson = TaJsonSerialize(publication);
    fs.writeFileSync(outPath, JSON.stringify(manifestJson, null, "  "), "utf8");
    console.log("已写出:", path.resolve(outPath));
    publication.freeDestroy();
    process.exit(0);
})().catch((err) => {
    console.error("解析失败:", err);
    process.exit(1);
});

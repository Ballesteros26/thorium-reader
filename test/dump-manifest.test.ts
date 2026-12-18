import "reflect-metadata"; // 必須第一行  
import { it } from "@jest/globals"; // 新增：與倉庫其他測試一致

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

initGlobalConverters_OPDS();
initGlobalConverters_SHARED();
initGlobalConverters_GENERIC();

setLcpNativePluginPath(path.join(process.cwd(), "external-assets", "lcp.node"));

it("dump manifest", async () => {
    const filePath = process.env.EPUB_PATH;
    const outPath = process.env.OUT_PATH || "manifest-desktop.json";

    if (!filePath || !fs.existsSync(filePath)) {
        throw new Error("請設置 EPUB_PATH 環境變量指向 epub 文件");
    }

    const publication = await PublicationParsePromise(path.resolve(filePath));
    const manifestJson = TaJsonSerialize(publication);
    fs.writeFileSync(outPath, JSON.stringify(manifestJson, null, "  "), "utf8");
    console.log("已寫出:", path.resolve(outPath));
    publication.freeDestroy();
}, 60000);

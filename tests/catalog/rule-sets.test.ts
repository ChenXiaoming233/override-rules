import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ruleSets } from "../../src/catalog/rule-sets";
import {
    validateMrsContent,
    validateRuleProviderContent,
} from "../../src/catalog/rule-provider-format";
import type { RuleProvider } from "../../src/types/clash";

const SAMPLES: Record<string, string> = {
    ADBlock: "payload:\n  - '+.example.com'\n",
    QiufengADBlock: "# comment\npayload:\n  - 'example.com'\n",
    SogouInput: "DOMAIN-SUFFIX,example.com\nPROCESS-NAME,Example\n",
    StaticResources: "example.com\n+.example.net\n",
    CDNResources: "DOMAIN,example.com\n",
    TikTok: "DOMAIN-SUFFIX,example.com\n",
    EHentai: "DOMAIN-SUFFIX,example.com\n",
    SteamFix: "DOMAIN-SUFFIX,example.com\n",
    GoogleFCM: "DOMAIN,example.com\n",
    AdditionalFilter: "DOMAIN,example.com\n",
    AdditionalCDNResources: "DOMAIN,example.com\n",
    Weibo: "DOMAIN-SUFFIX,example.com\n",
    GFWList: "payload:\n  - '+.example.com'\n",
};

describe("rule provider contracts", () => {
    for (const [name, provider] of Object.entries(ruleSets)) {
        // mrs 为二进制格式，使用 validateMrsContent 单独校验。
        if (provider.format === "mrs") continue;
        it(`${name} 的声明格式可解析对应内容`, () => {
            assert.doesNotThrow(() =>
                validateRuleProviderContent(name, provider as RuleProvider, SAMPLES[name])
            );
        });
    }

    it("LinuxDO 使用 MetaCubeX geosite mrs 规则集", () => {
        assert.equal(ruleSets.LinuxDO.type, "http");
        assert.equal(ruleSets.LinuxDO.behavior, "domain");
        assert.equal(ruleSets.LinuxDO.format, "mrs");
        assert.equal(ruleSets.LinuxDO.interval, 86400);
        assert.equal(
            ruleSets.LinuxDO.url,
            "https://github.com/MetaCubeX/meta-rules-dat/raw/refs/heads/meta/geo/geosite/linuxdo.mrs"
        );
        assert.equal(ruleSets.LinuxDO.path, "./ruleset/linuxdo.mrs");
    });

    it("mrs 校验接受 Zstd 魔数并拒绝文本内容", () => {
        const valid = new Uint8Array([0x28, 0xb5, 0x2f, 0xfd]).buffer;
        const text = new Uint8Array([0x3c, 0x68, 0x74, 0x6d, 0x6c, 0x3e]).buffer;
        assert.doesNotThrow(() => validateMrsContent("LinuxDO", valid));
        assert.throws(() => validateMrsContent("Broken", text), /Zstd/);
    });

    it("拒绝 yaml 声明却使用 classical 文本的 provider", () => {
        assert.throws(
            () =>
                validateRuleProviderContent(
                    "Broken",
                    { ...ruleSets.ADBlock, behavior: "domain", format: "yaml" },
                    "DOMAIN,example.com\n"
                ),
            /payload/
        );
    });

    it("拒绝 domain 规则集中混入 classical 规则", () => {
        assert.throws(
            () =>
                validateRuleProviderContent(
                    "Broken",
                    { ...ruleSets.StaticResources, behavior: "domain" },
                    "DOMAIN,example.com\n"
                ),
            /domain/
        );
    });
});

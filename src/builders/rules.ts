/**
 * 路由规则构建。
 *
 * 规则中引用的规则集名称通过 `ruleSet()` 生成，受 `RuleSetKey` 类型约束，
 * 不会出现引用未注册规则集的静默错误。
 */

import { PROXY_GROUPS } from "../catalog/group-names";
import { ruleSet } from "../catalog/rule-sets";
import { isNotNull } from "../utils/primitives";

export interface BuildRulesInput {
    quicEnabled: boolean;
    hasTailscale: boolean;
}

/**
 * 构建最终的规则列表。
 * @param input.quicEnabled - 是否允许 QUIC（未启用时插入 UDP:443 拦截规则）
 * @param input.hasTailscale - 是否存在 Tailscale 节点（决定是否生成 Tailscale IP 段分流规则）
 */
export function buildRules({ quicEnabled, hasTailscale }: BuildRulesInput): string[] {
    return [
        `DOMAIN-SUFFIX,ts.net,DIRECT`,
        `IP-CIDR,45.121.184.0/24,DIRECT,no-resolve`,
        `IP-CIDR,103.10.124.0/23,DIRECT,no-resolve`,
        `IP-CIDR,103.28.54.0/24,DIRECT,no-resolve`,
        `IP-CIDR,146.66.152.0/24,DIRECT,no-resolve`,
        `IP-CIDR,146.66.155.0/24,DIRECT,no-resolve`,
        `IP-CIDR,155.133.224.0/19,DIRECT,no-resolve`,
        `IP-CIDR,162.254.192.0/21,DIRECT,no-resolve`,
        `IP-CIDR,185.25.180.0/22,DIRECT,no-resolve`,
        `IP-CIDR,192.69.96.0/22,DIRECT,no-resolve`,
        `IP-CIDR,205.196.6.0/24,DIRECT,no-resolve`,
        `IP-CIDR,208.64.200.0/22,DIRECT,no-resolve`,
        `IP-CIDR,208.78.164.0/22,DIRECT,no-resolve`,
        !quicEnabled ? `AND,((DST-PORT,443),(NETWORK,UDP)),REJECT` : null,
        hasTailscale ? `IP-CIDR,100.64.0.0/10,${PROXY_GROUPS.TAILSCALE},no-resolve` : null,
        hasTailscale ? `IP-CIDR,fd7a:115c:a1e0::/48,${PROXY_GROUPS.TAILSCALE},no-resolve` : null,
        `GEOIP,private,DIRECT,no-resolve`,
        // 早于广告与通用规则，确保 linux.do 与 ldstatic.com 直连。
        ruleSet("LinuxDO", "DIRECT"),
        ruleSet("SogouInput", PROXY_GROUPS.SOGOU_INPUT),
        ruleSet("ADBlock", PROXY_GROUPS.AD_BLOCK),
        ruleSet("QiufengADBlock", PROXY_GROUPS.AD_BLOCK),
        ruleSet("AdditionalFilter", PROXY_GROUPS.AD_BLOCK),
        `DOMAIN-SUFFIX,truthsocial.com,${PROXY_GROUPS.TRUTH_SOCIAL}`,
        `AND,((RULE-SET,StaticResources),(GEOSITE,cn)),DIRECT`,
        `AND,((RULE-SET,StaticResources),(GEOIP,cn,no-resolve)),DIRECT`,
        `AND,((RULE-SET,CDNResources),(GEOSITE,cn)),DIRECT`,
        `AND,((RULE-SET,CDNResources),(GEOIP,cn,no-resolve)),DIRECT`,
        `AND,((RULE-SET,AdditionalCDNResources),(GEOSITE,cn)),DIRECT`,
        `AND,((RULE-SET,AdditionalCDNResources),(GEOIP,cn,no-resolve)),DIRECT`,
        ruleSet("SteamFix", "DIRECT"),
        `DOMAIN-SUFFIX,steamcontent.com,DIRECT`,
        `GEOSITE,steam@cn,DIRECT`,
        ruleSet("StaticResources", PROXY_GROUPS.STATIC_RESOURCES),
        ruleSet("CDNResources", PROXY_GROUPS.STATIC_RESOURCES),
        ruleSet("AdditionalCDNResources", PROXY_GROUPS.STATIC_RESOURCES),
        `GEOSITE,category-cryptocurrency,${PROXY_GROUPS.CRYPTO}`,
        `GEOSITE,category-finance,${PROXY_GROUPS.FINANCE}`,
        `GEOSITE,category-ai-!cn,${PROXY_GROUPS.AI_SERVICE}`,
        `GEOSITE,bilibili,${PROXY_GROUPS.BILIBILI}`,
        `GEOSITE,youtube,${PROXY_GROUPS.YOUTUBE}`,
        `GEOSITE,telegram,${PROXY_GROUPS.TELEGRAM}`,
        `GEOIP,telegram,${PROXY_GROUPS.TELEGRAM},no-resolve`,
        `GEOSITE,xbox,${PROXY_GROUPS.XBOX}`,
        `GEOSITE,epicgames,${PROXY_GROUPS.GAMING}`,
        `GEOSITE,playstation,${PROXY_GROUPS.GAMING}`,
        `GEOSITE,nintendo,${PROXY_GROUPS.GAMING}`,
        `GEOSITE,ea,${PROXY_GROUPS.GAMING}`,
        `GEOSITE,ubisoft,${PROXY_GROUPS.GAMING}`,
        `GEOSITE,riot,${PROXY_GROUPS.GAMING}`,
        `GEOSITE,rockstar,${PROXY_GROUPS.GAMING}`,
        `GEOSITE,github,${PROXY_GROUPS.GITHUB}`,
        `GEOSITE,netflix,${PROXY_GROUPS.NETFLIX}`,
        `GEOSITE,twitch,${PROXY_GROUPS.TWITCH}`,
        `GEOIP,netflix,${PROXY_GROUPS.NETFLIX},no-resolve`,
        `GEOSITE,spotify,${PROXY_GROUPS.SPOTIFY}`,
        `GEOSITE,bahamut,${PROXY_GROUPS.BAHAMUT}`,
        `GEOSITE,pikpak,${PROXY_GROUPS.PIKPAK}`,
        `GEOSITE,twitter,${PROXY_GROUPS.TWITTER}`,
        ruleSet("Weibo", PROXY_GROUPS.WEIBO),
        ruleSet("EHentai", PROXY_GROUPS.EHENTAI),
        ruleSet("TikTok", PROXY_GROUPS.TIKTOK),
        ruleSet("GoogleFCM", "DIRECT"),
        `GEOSITE,google-play@cn,DIRECT`,
        `GEOSITE,bing,${PROXY_GROUPS.BING}`,
        `GEOSITE,onedrive,${PROXY_GROUPS.ONEDRIVE}`,
        `GEOSITE,microsoft@cn,DIRECT`,
        `GEOSITE,apple,${PROXY_GROUPS.APPLE}`,
        `GEOSITE,microsoft,${PROXY_GROUPS.MICROSOFT}`,
        `GEOSITE,google,${PROXY_GROUPS.GOOGLE}`,
        ruleSet("GFWList", PROXY_GROUPS.SELECT),
        `DOMAIN,checkout.steampowered.com,${PROXY_GROUPS.SELECT}`,
        `GEOSITE,steam,${PROXY_GROUPS.GAMING}`,
        `GEOSITE,cn,DIRECT`,
        `GEOIP,cn,DIRECT`,
        `MATCH,${PROXY_GROUPS.FINAL}`,
    ].filter(isNotNull);
}

---
id: "apple-hig"
name: "Human Interface Guidelines (HIG)"
name_ja: "Apple Human Interface Guidelines（HIG）"
organization: "Apple"
organization_ja: "Apple"
url: "https://developer.apple.com/design/human-interface-guidelines/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "cross-industry"
sub_sector: "os-platform"
ui_archetypes:
  - "consumer-mobile-first"
  - "omnichannel-physical"
layers_covered:
  - "ux-patterns"
  - "content-guidelines"
  - "figma-kit"
  - "brand-philosophy"
scripts:
  - "latin"
  - "cjk-ja"
  - "multilingual-rtl"
a11y_bar: "wcag-aa"
summary_en: "Apple's canonical native platform guidelines defining interaction hierarchy, platform ergonomics, accessibility, and spatial design across iOS, macOS, watchOS, and visionOS."
summary_ja: "iOSやmacOS、visionOSなどApple全プラットフォームの標準インタラクション指針。操作の一貫性や視認性、アクセシビリティ、多言語対応の原則を体系化した定番リファレンスです。"
keywords_ja:
  - "Apple HIG"
  - "iOS設計"
  - "ネイティブUI"
  - "ガイドライン"
  - "マルチデバイス"
---

## Why Benchmark This

Apple's Human Interface Guidelines remain the gold standard for platform-native ergonomics, clarity, and deference to content. Rather than prescribing rigid CSS tokens, the HIG teaches foundational interaction judgment: how navigation hierarchies map to user mental models across mobile, desktop, wearable, and spatial contexts; how Dynamic Type scales gracefully for accessibility; and how system materials, motion, and haptics reinforce direct manipulation without visual noise. Paired alongside Google's Material 3, it provides an essential comparative lens on native gesture conventions, modal sheet behavior, and cross-script internationalization across Latin, Japanese, and RTL interfaces.

## Watch-Outs & Boundaries

Native Apple platform conventions do not translate one-to-one to browser-based enterprise SaaS or dense multi-column web consoles. Copying iOS bottom tab bars, large navigation titles, or pill-shaped consumer controls blindly into a desktop web workflow wastes vertical space and breaks keyboard expectations. Furthermore, Apple's public marketing web CSS is a notorious trap for Japanese localization: in `measured_web_tokens` (`scope: "public-web-css"`), both `apple` and `apple-jp` fall into **Cluster 8 (`en-dominant-trap`)** with ultra-tight heading line-height (`~1.09–1.10`) and negative body letter-spacing (`-0.021em`), which reflects aggressive marketing typography rather than readable Japanese app UI.

## Standout Patterns & Components

- **Cross-platform navigation patterns:** Clear distinctions between flat tab bars, hierarchical split views, and temporary modal sheets across screen sizes.
- **Dynamic Type & accessibility scaling:** Proportionally balanced text styles, bold-text accommodations, reduced-motion fallbacks, and VoiceOver focus order.
- **Japanese & multi-script platform support:** Native system font pairing (`Hiragino Sans` / `SF Pro`) with guidance on `禁則処理`, ruby/furigana contexts, and avoiding clipped truncation on localized labels.
- **System materials & depth:** Translucent vibrancy layers and semantic system colors that adapt automatically between light, dark, and elevated contrast modes.
- **Direct manipulation & feedback:** Standardized drag-and-drop, pull-to-refresh, confirmation dialogs, and non-intrusive toast/banner semantics.

## AI Agent Pairing Notes

Use the HIG when designing native iOS/macOS apps, mobile-first consumer experiences, or responsive web apps that must feel natural to Apple users. For web implementations, translate HIG interaction principles into accessible `shadcnblocks` or Radix primitives rather than mimicking iOS chrome literally, and pair with a clean `DESIGN.md` token file. When targeting Japanese web or app interfaces, explicitly override Apple's Cluster 8 public-web marketing tokens using `locales/en-ja-token-priors.json` (`head_lh >= 1.40`, `body_lh >= 1.60`, strip negative tracking) and `playbooks/cjk-jp-localization.md`—never copy the `measured_web_tokens` public-web CSS snapshot directly into product forms.

import { computeCalibratedMetrics as computeCoreMetrics, JA_FONT_STACK, LATIN_FONT_STACK } from "../calibrate/en-to-ja.js";
import type { ResolvedBrand } from "../brand/resolve-brand.js";
import { BASE_CONTROL_RADIUS_PX, round3 } from "../emitters/design-md-legacy.js";
import { assertNoForbiddenKeys } from "./forbidden-keys.js";
import { buildProjectDtcgTokens } from "./project-tokens.js";
import type { EnJaPriors, ProjectManifest } from "./types.js";

function hexToDtcgColor(hex: string) {
  const clean = hex.replace(/^#/, "");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return {
    colorSpace: "srgb",
    components: [round3(r), round3(g), round3(b)],
    hex: `#${clean.toLowerCase()}`,
  };
}


export const MODES_EXTENSION = "dev.enja.modes";

/** Attach a `ja` mode override to a base DTCG token; the base value stays the EN/default value. */
function withJaMode<T extends object>(
  token: T,
  jaValue: unknown,
  jaDescription?: string
): T & { $extensions: Record<string, { ja: unknown; ja_description?: string }> } {
  return {
    ...token,
    $extensions: {
      [MODES_EXTENSION]: jaDescription ? { ja: jaValue, ja_description: jaDescription } : { ja: jaValue },
    },
  };
}

/**
 * Generate the DTCG 2025.10 token object. With a token source the project's own tokens are the base and
 * only script-dependent paths gain a `ja` mode; without one this is the starter set.
 */
export function buildDtcgTokens(
  manifest: ProjectManifest,
  priors: EnJaPriors,
  brand?: ResolvedBrand
): Record<string, unknown> {
  if (brand?.token_set && brand.token_set.tokens.length > 0) return buildProjectDtcgTokens(manifest, priors, brand);
  return buildStarterDtcgTokens(manifest, priors, brand);
}

/** The starter set for a new project, with a brand palette and fonts overlaid when supplied. */
export function buildStarterDtcgTokens(
  manifest: ProjectManifest,
  priors: EnJaPriors,
  brand?: ResolvedBrand
): Record<string, unknown> {
  const m = computeCoreMetrics(manifest, priors);
  const brandPalette = brand?.has_palette && brand.primary_hex ? brand : undefined;
  const accentRef = brandPalette ? "{color.primitive.brand.primary}" : "{color.primitive.blue.700}";
  const accentHoverRef = brandPalette
    ? brandPalette.hover_hex
      ? "{color.primitive.brand.hover}"
      : "{color.primitive.brand.primary}"
    : "{color.primitive.blue.800}";
  const accentPrimitives: Record<string, unknown> = brandPalette
    ? {
        brand: {
          primary: { $type: "color", $value: hexToDtcgColor(brandPalette.primary_hex!) },
          ...(brandPalette.hover_hex
            ? { hover: { $type: "color", $value: hexToDtcgColor(brandPalette.hover_hex) } }
            : {}),
          ...Object.fromEntries(
            Object.entries(brandPalette.extra_colors).map(([name, hex]) => [
              name,
              { $type: "color", $value: hexToDtcgColor(hex) },
            ])
          ),
        },
      }
    : {
        blue: {
          "700": { $type: "color", $value: hexToDtcgColor("#1d4ed8") },
          "800": { $type: "color", $value: hexToDtcgColor("#1e40af") },
        },
      };
  const latinStack = brand ? [...brand.latin_stack] : [...LATIN_FONT_STACK];
  const jaStack = brand ? [...brand.ja_stack] : [...JA_FONT_STACK];

  const tokens: Record<string, unknown> = {
    $description:
      "W3C Design Tokens Community Group (DTCG) 2025.10 starter token set calibrated with empirical EN<->JA CSS priors (scope: public-web-css).",
    $extensions: {
      "dev.enja": {
        spec: "W3C DTCG 2025.10",
        spec_url: "https://www.designtokens.org/tr/2025.10/",
        project_name: manifest.project_name,
        locale_mode: manifest.locale_mode,
        surface_scope: manifest.surface_scope,
        empirical_sector: manifest.empirical_sector,
        priors_scope: priors.meta.scope,
        pinned_benchmarks: manifest.pinned_benchmarks ?? [],
        ...(brand && (brandPalette || brand.ja_fallback_override)
          ? {
              brand: {
                palette: brandPalette ? "supplied" : "placeholder",
                ...(brand.source_format ? { source_format: brand.source_format } : {}),
              },
            }
          : {}),
        ...(brand?.ja_fallback_override ? { layer_overrides: [brand.ja_fallback_override] } : {}),
      },
    },
    color: {
      primitive: {
        neutral: {
          "0": { $type: "color", $value: hexToDtcgColor("#ffffff") },
          "50": { $type: "color", $value: hexToDtcgColor("#f8fafc") },
          "100": { $type: "color", $value: hexToDtcgColor("#f1f5f9") },
          "300": { $type: "color", $value: hexToDtcgColor("#cbd5e1") },
          "500": { $type: "color", $value: hexToDtcgColor("#64748b") },
          "600": { $type: "color", $value: hexToDtcgColor("#475569") },
          "950": { $type: "color", $value: hexToDtcgColor("#0f172a") },
        },
        ...accentPrimitives,
        sky: {
          "700": { $type: "color", $value: hexToDtcgColor("#0369a1") },
        },
        green: {
          "700": { $type: "color", $value: hexToDtcgColor("#15803d") },
        },
        amber: {
          "700": { $type: "color", $value: hexToDtcgColor("#b45309") },
        },
        red: {
          "700": { $type: "color", $value: hexToDtcgColor("#b91c1c") },
        },
      },
      semantic: {
        surface: {
          canvas: {
            $type: "color",
            $value: "{color.primitive.neutral.0}",
            $description: "Primary canvas surface.",
          },
          subtle: {
            $type: "color",
            $value: "{color.primitive.neutral.50}",
            $description: "Secondary surface for sidebars, grouped panels, and zebra rows.",
          },
          muted: {
            $type: "color",
            $value: "{color.primitive.neutral.100}",
            $description: "Muted surface for subtle interactive backgrounds.",
          },
        },
        text: {
          primary: {
            $type: "color",
            $value: "{color.primitive.neutral.950}",
            $description: "Primary text (>= 15:1 contrast against canvas).",
          },
          secondary: {
            $type: "color",
            $value: "{color.primitive.neutral.600}",
            $description: "Secondary metadata and helper text (>= 4.5:1 WCAG AA on canvas).",
          },
          inverse: {
            $type: "color",
            $value: "{color.primitive.neutral.0}",
            $description: "Foreground text on solid accent or status fills.",
          },
        },
        border: {
          subtle: {
            $type: "color",
            $value: "{color.primitive.neutral.300}",
            $description: "Non-interactive structural divider hairline.",
          },
          control: {
            $type: "color",
            $value: "{color.primitive.neutral.500}",
            $description: "Form input and control border (>= 3:1 WCAG 2.2 SC 1.4.11).",
          },
          focus: {
            $type: "color",
            $value: accentRef,
            $description: "Keyboard focus ring color (>= 3:1 against adjacent surfaces).",
          },
        },
        accent: {
          primary: {
            $type: "color",
            $value: accentRef,
          },
          hover: {
            $type: "color",
            $value: accentHoverRef,
          },
        },
        status: {
          info: { $type: "color", $value: "{color.primitive.sky.700}" },
          success: { $type: "color", $value: "{color.primitive.green.700}" },
          warning: { $type: "color", $value: "{color.primitive.amber.700}" },
          danger: { $type: "color", $value: "{color.primitive.red.700}" },
        },
      },
    },
    font: {
      family: {
        sans: withJaMode(
          {
            $type: "fontFamily",
            $value: latinStack,
            $description: "Base UI family. The ja mode swaps in a cross-OS Japanese gothic fallback stack paired with Latin UI metrics.",
          },
          jaStack
        ),
        mono: {
          $type: "fontFamily",
          $value: ["JetBrains Mono", "BIZ UDGothic", "ui-monospace", "monospace"],
        },
      },
      weight: {
        regular: { $type: "fontWeight", $value: 400 },
        medium: {
          $type: "fontWeight",
          $value: 500,
          $description: "Latin UI emphasis only; omit for CJK-JA to stay within the 2-weight ceiling.",
        },
        semibold: {
          $type: "fontWeight",
          $value: 600,
          $description: "Latin heading/button emphasis only; use 700 for CJK-JA.",
        },
        bold: { $type: "fontWeight", $value: 700 },
        heading: withJaMode(
          { $type: "fontWeight", $value: 600, $description: "Heading and primary-button weight." },
          700
        ),
      },
      size: {
        body: { $type: "dimension", $value: { value: 16, unit: "px" } },
        caption: { $type: "dimension", $value: { value: 14, unit: "px" } },
        heading: withJaMode(
          {
            $type: "dimension",
            $value: { value: m.enMaxDisplayPx, unit: "px" },
            $description: `Display cap calibrated for surface_scope=${manifest.surface_scope} (marketing: 48px EN / 36px JA; web-app: 32px EN / 28px JA).`,
          },
          { value: m.jaMaxDisplayPx, unit: "px" }
        ),
      },
      lineHeight: {
        heading: withJaMode(
          { $type: "number", $value: m.enHeadLh },
          m.jaHeadLh,
          `Calibrated from ${manifest.empirical_sector} sector median (${m.sector.jp_head_lh}) within Tier-1 1.35-1.50 range.`
        ),
        body: withJaMode(
          { $type: "number", $value: m.enBodyLh },
          m.jaBodyProseLh,
          `Calibrated from ${manifest.empirical_sector} sector median (${m.sector.jp_body_lh}) with >= 1.60 floor.`
        ),
        bodyDense: {
          $type: "number",
          $value: m.jaBodyDenseLh,
          $description: "Dense numeric tables and single-line controls only; shared by both locales.",
        },
      },
      letterSpacing: {
        heading: withJaMode(
          {
            $type: "dimension",
            $value: { value: -0.02, unit: "rem" },
            $description: "Latin display negative tracking (-0.02em equivalent at 16px root).",
          },
          { value: 0, unit: "rem" },
          "Zero negative tracking on :lang(ja); optional +0.02rem to +0.05rem for pure-kanji editorial titles."
        ),
        body: {
          $type: "dimension",
          $value: { value: 0, unit: "rem" },
        },
      },
      scaleRatio: withJaMode({ $type: "number", $value: m.enScaleRatio }, m.jaScaleRatio),
    },
    typography: {
      heading: {
        $type: "typography",
        $value: {
          fontFamily: "{font.family.sans}",
          fontSize: "{font.size.heading}",
          fontWeight: "{font.weight.heading}",
          letterSpacing: "{font.letterSpacing.heading}",
          lineHeight: "{font.lineHeight.heading}",
        },
      },
      body: {
        $type: "typography",
        $value: {
          fontFamily: "{font.family.sans}",
          fontSize: "{font.size.body}",
          fontWeight: "{font.weight.regular}",
          letterSpacing: "{font.letterSpacing.body}",
          lineHeight: "{font.lineHeight.body}",
        },
      },
      bodyDense: {
        $type: "typography",
        $value: {
          fontFamily: "{font.family.sans}",
          fontSize: "{font.size.caption}",
          fontWeight: "{font.weight.regular}",
          letterSpacing: "{font.letterSpacing.body}",
          lineHeight: "{font.lineHeight.bodyDense}",
        },
      },
    },
    space: {
      "1": { $type: "dimension", $value: { value: 4, unit: "px" } },
      "2": { $type: "dimension", $value: { value: 8, unit: "px" } },
      "3": { $type: "dimension", $value: { value: 12, unit: "px" } },
      "4": { $type: "dimension", $value: { value: 16, unit: "px" } },
      "6": { $type: "dimension", $value: { value: 24, unit: "px" } },
      "8": { $type: "dimension", $value: { value: 32, unit: "px" } },
      "12": { $type: "dimension", $value: { value: 48, unit: "px" } },
    },
    radius: {
      control: {
        $type: "dimension",
        $value: { value: BASE_CONTROL_RADIUS_PX, unit: "px" },
        $description: "Single control radius shared by every locale; set it from your base system.",
      },
      card: { $type: "dimension", $value: { value: 8, unit: "px" } },
      pill: { $type: "dimension", $value: { value: 9999, unit: "px" } },
    },
    size: {
      target: {
        aaMinimum: {
          $type: "dimension",
          $value: { value: 24, unit: "px" },
          $description: "WCAG 2.2 SC 2.5.8 minimum interactive target floor.",
        },
        touchRecommended: {
          $type: "dimension",
          $value: { value: 44, unit: "px" },
          $description: "Recommended mobile/civic/AAA interactive hit target.",
        },
      },
      measure: {
        jaProseMax: {
          $type: "dimension",
          $value: { value: 40, unit: "rem" },
          $description: "Upper bound for comfortable Japanese prose measure (~35-40 full-width glyphs at 16px).",
        },
      },
    },
    elevation: {
      shadow: {
        popover: {
          $type: "shadow",
          $value: {
            color: hexToDtcgColor("#0f172a"),
            offsetX: { value: 0, unit: "px" },
            offsetY: { value: 4, unit: "px" },
            blur: { value: 12, unit: "px" },
            spread: { value: 0, unit: "px" },
          },
        },
        modal: {
          $type: "shadow",
          $value: {
            color: hexToDtcgColor("#0f172a"),
            offsetX: { value: 0, unit: "px" },
            offsetY: { value: 12, unit: "px" },
            blur: { value: 28, unit: "px" },
            spread: { value: -4, unit: "px" },
          },
        },
      },
    },
    motion: {
      duration: {
        fast: { $type: "duration", $value: { value: 120, unit: "ms" } },
        normal: { $type: "duration", $value: { value: 200, unit: "ms" } },
        reduced: { $type: "duration", $value: { value: 0, unit: "ms" } },
      },
    },
  };

  assertNoForbiddenKeys(tokens, "tokens.dtcg.json");
  return tokens;
}

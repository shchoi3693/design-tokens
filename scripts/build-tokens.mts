import StyleDictionary from "style-dictionary";
import type { TransformedToken } from "style-dictionary/types";
import { register } from "@tokens-studio/sd-transforms";

// tokens-studio 전처리기 등록: 토큰 세트 키("KCC Design System/Mode 1")와 $themes, $metadata를 걷어 냅니다.
register(StyleDictionary, { excludeParentKeys: true });

const tokenType = (token: TransformedToken) => token.$type ?? token.type;

// color 토큰은 --color-* 로, 나머지는 경로 그대로 (--spacing-1, --text-xs)
StyleDictionary.registerTransform({
  name: "kcc/name",
  type: "name",
  transform: (token) => {
    const name = token.path.join("-");
    return tokenType(token) === "color" ? `color-${name}` : name;
  },
});

// Figma number 변수(spacing, text)는 px 단위로 내보냅니다.
StyleDictionary.registerTransform({
  name: "kcc/number-px",
  type: "value",
  filter: (token) => tokenType(token) === "number",
  transform: (token) => `${token.$value ?? token.value}px`,
});

const sd = new StyleDictionary({
  source: ["tokens/tokens.json"],
  preprocessors: ["tokens-studio"],
  platforms: {
    css: {
      transforms: ["kcc/name", "kcc/number-px"],
      buildPath: "dist/",
      files: [
        {
          destination: "tokens.css",
          format: "css/variables",
          options: { selector: ":root", outputReferences: true },
        },
      ],
    },
  },
});

await sd.cleanAllPlatforms();
await sd.buildAllPlatforms();

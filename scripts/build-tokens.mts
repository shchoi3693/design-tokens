import StyleDictionary from 'style-dictionary';
import type { TransformedToken } from 'style-dictionary/types';
import { register } from '@tokens-studio/sd-transforms';

// tokens-studio 전처리기 등록: 토큰 세트 키("KCC Design System/Mode 1")와 $themes, $metadata를 걷어 냅니다.
register(StyleDictionary, { excludeParentKeys: true });

const tokenType = (token: TransformedToken) => token.$type ?? token.type;

const COLOR_NAMESPACE: Record<string, string> = {
  foreground: 'text-color',
  background: 'background-color',
  stroke: 'border-color',
};

// color 토큰은 --color-* 로, 나머지는 경로 그대로 (--spacing-1, --text-xs)
StyleDictionary.registerTransform({
  name: 'kcc/name',
  type: 'name',
  transform: token => {
    if (tokenType(token) !== 'color') return token.path.join('-');

    const [group, ...rest] = token.path;
    const tail = rest.filter(segment => segment !== 'default');
    const namespace = COLOR_NAMESPACE[group] ?? `color-${group}`;
    return [namespace, ...tail].join('-');
  },
});

// Figma number 변수(spacing, text)는 px 단위로 내보냅니다.
StyleDictionary.registerTransform({
  name: 'kcc/number-px',
  type: 'value',
  filter: token => tokenType(token) === 'number',
  transform: token => `${Number(token.$value ?? token.value) / 16}rem`,
});

const sd = new StyleDictionary({
  source: ['tokens/tokens.json'],
  preprocessors: ['tokens-studio'],
  platforms: {
    css: {
      transforms: ['kcc/name', 'kcc/number-px'],
      buildPath: 'dist/',
      files: [
        {
          destination: 'tokens.css',
          format: 'css/variables',
          options: { selector: '@theme', outputReferences: true },
        },
      ],
    },
  },
});

await sd.cleanAllPlatforms();
await sd.buildAllPlatforms();

export function hexToRgb(hex) {
  if (!hex || typeof hex !== 'string') return { r: 15, g: 23, b: 42 };
  let clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    clean = clean
      .split('')
      .map((c) => c + c)
      .join('');
  }
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return { r: 15, g: 23, b: 42 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHex(r, g, b) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function rgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
      default:
        break;
    }
    h /= 6;
  }
  return { h: h * 360, s: s * 100, l: l * 100 };
}

export function hslToRgb(h, s, l) {
  const hn = ((h % 360) + 360) % 360 / 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;

  if (sn === 0) {
    const val = Math.round(ln * 255);
    return { r: val, g: val, b: val };
  }

  const hue2rgb = (p, q, t) => {
    let tn = t;
    if (tn < 0) tn += 1;
    if (tn > 1) tn -= 1;
    if (tn < 1 / 6) return p + (q - p) * 6 * tn;
    if (tn < 1 / 2) return q;
    if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
    return p;
  };

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  return {
    r: Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, hn) * 255),
    b: Math.round(hue2rgb(p, q, hn - 1 / 3) * 255),
  };
}

export function getLuminance(hex) {
  if (!hex || hex === 'transparent') return 0.85;
  const { r, g, b } = hexToRgb(hex);
  const toLinear = (c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function rgbaString(hex, opacity) {
  const { r, g, b } = hexToRgb(hex);
  const a = Math.max(0, Math.min(1, Number(opacity)));
  const formattedA = Number(a.toFixed(3));
  return `rgba(${r}, ${g}, ${b}, ${formattedA})`;
}

export function adjustColorLuminance(hex, deltaPercent) {
  const { r, g, b } = hexToRgb(hex);
  const { h, s, l } = rgbToHsl(r, g, b);
  const nextL = Math.max(2, Math.min(98, l + deltaPercent));
  const rgb = hslToRgb(h, s, nextL);
  return rgbToHex(rgb.r, rgb.g, rgb.b);
}

export function tintShadowColor(hex, saturationPercent) {
  const { r, g, b } = hexToRgb(hex);
  const { h, l } = rgbToHsl(r, g, b);
  const clampedL = Math.min(l, 28);
  const rgb = hslToRgb(h, saturationPercent, clampedL);
  return rgbToHex(rgb.r, rgb.g, rgb.b);
}

export function generateRealisticLayers(config) {
  const {
    elevation = 5,
    lightX = 0,
    lightY = -0.75,
    softness = 1,
    baseColor = '#1E293B',
    tintSaturation = 35,
  } = config;

  const layerCount = elevation <= 2 ? 3 : elevation <= 6 ? 4 : 5;
  const shadowColor = tintShadowColor(baseColor, tintSaturation);
  const dirX = -lightX;
  const dirY = -lightY;
  const baseDistance = Math.pow(elevation, 1.55) * 1.15;
  const baseOpacity = Math.min(0.24, 0.045 + elevation * 0.015);

  const layers = [];
  for (let i = 0; i < layerCount; i += 1) {
    const t = (i + 1) / layerCount;
    const exp = Math.pow(t, 2.15);
    const x = Math.round(dirX * baseDistance * exp * 10) / 10;
    const y = Math.round(dirY * baseDistance * exp * 10) / 10;
    const blur = Math.max(1, Math.round((baseDistance * exp * 1.9 + 1.5) * softness * 10) / 10);
    const spread = Math.round(-elevation * 0.45 * exp * 10) / 10;
    const opacity = Number(
      Math.max(0.02, baseOpacity * (0.45 + 0.55 * Math.pow(t, 0.85)) / (layerCount * 0.52)).toFixed(3)
    );

    layers.push({
      id: `auto-${i + 1}`,
      x,
      y,
      blur,
      spread,
      color: shadowColor,
      opacity,
      inset: false,
      visible: true,
    });
  }
  return layers;
}

export function formatBoxShadowLayers(layers, multiline = true) {
  const visible = (layers || []).filter((l) => l.visible !== false);
  if (visible.length === 0) return 'none';
  const parts = visible.map((l) => {
    const insetStr = l.inset ? 'inset ' : '';
    return `${insetStr}${l.x}px ${l.y}px ${l.blur}px ${l.spread}px ${rgbaString(l.color, l.opacity)}`;
  });
  return multiline ? parts.join(',\n  ') : parts.join(', ');
}

export function buildHoverLayers(layers) {
  return (layers || []).map((l) => {
    if (l.inset) return l;
    return {
      ...l,
      x: Math.round(l.x * 1.25 * 10) / 10,
      y: Math.round((l.y * 1.35 + 2) * 10) / 10,
      blur: Math.round((l.blur * 1.25 + 4) * 10) / 10,
      opacity: Number(Math.min(1, l.opacity * 1.15).toFixed(3)),
    };
  });
}

export function computeNeumorphism(config) {
  const {
    baseColor = '#E4E9F2',
    shape = 'flat',
    distance = 14,
    intensity = 0.16,
    blur = 28,
    angle = 'top-left',
  } = config;

  const angleMap = {
    'top-left': { sx: 1, sy: 1 },
    'top-right': { sx: -1, sy: 1 },
    'bottom-left': { sx: 1, sy: -1 },
    'bottom-right': { sx: -1, sy: -1 },
  };
  const { sx, sy } = angleMap[angle] || angleMap['top-left'];

  const shift = Math.round(intensity * 100);
  const darkColor = adjustColorLuminance(baseColor, -shift);
  const lightColor = adjustColorLuminance(baseColor, Math.min(28, shift * 1.15));

  const isPressed = shape === 'pressed';
  const insetPrefix = isPressed ? 'inset ' : '';

  const dx = sx * distance;
  const dy = sy * distance;

  const boxShadow = `${insetPrefix}${dx}px ${dy}px ${blur}px ${darkColor}, ${insetPrefix}${-dx}px ${-dy}px ${blur}px ${lightColor}`;
  const boxShadowMultiline = `${insetPrefix}${dx}px ${dy}px ${blur}px ${darkColor},\n  ${insetPrefix}${-dx}px ${-dy}px ${blur}px ${lightColor}`;

  let background = baseColor;
  if (shape === 'concave' || shape === 'convex') {
    const gradAngleMap = {
      'top-left': '145deg',
      'top-right': '225deg',
      'bottom-left': '45deg',
      'bottom-right': '315deg',
    };
    const deg = gradAngleMap[angle] || '145deg';
    const c1 = adjustColorLuminance(baseColor, shape === 'concave' ? -6 : 6);
    const c2 = adjustColorLuminance(baseColor, shape === 'concave' ? 6 : -6);
    background = `linear-gradient(${deg}, ${c1}, ${c2})`;
  }

  return {
    boxShadow,
    boxShadowMultiline,
    background,
    darkColor,
    lightColor,
  };
}

export function formatTextShadowLayers(layers, multiline = true) {
  const visible = (layers || []).filter((l) => l.visible !== false);
  if (visible.length === 0) return 'none';
  const parts = visible.map((l) => `${l.x}px ${l.y}px ${l.blur}px ${rgbaString(l.color, l.opacity)}`);
  return multiline ? parts.join(',\n  ') : parts.join(', ');
}

export function formatDropShadowLayers(layers, multiline = true) {
  const visible = (layers || []).filter((l) => l.visible !== false);
  if (visible.length === 0) return 'none';
  const parts = visible.map(
    (l) => `drop-shadow(${l.x}px ${l.y}px ${l.blur}px ${rgbaString(l.color, l.opacity)})`
  );
  return multiline ? parts.join('\n  ') : parts.join(' ');
}

export function generateCodeOutput({
  mode,
  format,
  multiline,
  includeHover,
  boxLayers,
  neuConfig,
  textLayers,
  dropLayers,
}) {
  let propName = 'box-shadow';
  let reactProp = 'boxShadow';
  let cssValue = 'none';
  let cssValueSingle = 'none';
  let extraCssLines = [];
  let hoverValue = null;

  if (mode === 'box') {
    cssValue = formatBoxShadowLayers(boxLayers, multiline);
    cssValueSingle = formatBoxShadowLayers(boxLayers, false);
    if (includeHover) {
      hoverValue = formatBoxShadowLayers(buildHoverLayers(boxLayers), multiline);
    }
  } else if (mode === 'neumorphism') {
    const neu = computeNeumorphism(neuConfig);
    cssValue = multiline ? neu.boxShadowMultiline : neu.boxShadow;
    cssValueSingle = neu.boxShadow;
    extraCssLines = [
      `border-radius: ${neuConfig.radius}px;`,
      `background: ${neu.background};`,
    ];
  } else if (mode === 'text') {
    propName = 'text-shadow';
    reactProp = 'textShadow';
    cssValue = formatTextShadowLayers(textLayers, multiline);
    cssValueSingle = formatTextShadowLayers(textLayers, false);
  } else if (mode === 'drop') {
    propName = 'filter';
    reactProp = 'filter';
    cssValue = formatDropShadowLayers(dropLayers, multiline);
    cssValueSingle = formatDropShadowLayers(dropLayers, false);
  }

  if (format === 'css') {
    const baseBlock = multiline
      ? `.shadow-element {\n${extraCssLines.map((l) => `  ${l}\n`).join('')}  ${propName}:\n  ${cssValue};\n${
          includeHover && mode === 'box' ? '  transition: box-shadow 0.25s ease, transform 0.25s ease;\n' : ''
        }}`
      : `.shadow-element { ${extraCssLines.join(' ')} ${propName}: ${cssValueSingle};${
          includeHover && mode === 'box' ? ' transition: box-shadow 0.25s ease, transform 0.25s ease;' : ''
        } }`.replace(/\s+/g, ' ');

    if (includeHover && mode === 'box' && hoverValue) {
      const hoverBlock = multiline
        ? `\n\n.shadow-element:hover {\n  transform: translateY(-3px);\n  box-shadow:\n  ${hoverValue};\n}`
        : ` .shadow-element:hover { transform: translateY(-3px); box-shadow: ${formatBoxShadowLayers(
            buildHoverLayers(boxLayers),
            false
          )}; }`;
      return baseBlock + hoverBlock;
    }
    return baseBlock;
  }

  if (format === 'tailwind') {
    const twVal = cssValueSingle.replace(/\s*,\s*/g, ',').replace(/\s+/g, '_');
    const arbitrary =
      mode === 'box' || mode === 'neumorphism'
        ? `shadow-[${twVal}]`
        : mode === 'text'
        ? `[text-shadow:${twVal}]`
        : `[filter:${twVal}]`;

    if (!multiline) {
      return arbitrary;
    }

    const themeVar =
      mode === 'box' || mode === 'neumorphism'
        ? `@theme {\n  --shadow-studio: ${cssValueSingle};\n}`
        : `:root {\n  --studio-${mode}-shadow: ${cssValueSingle};\n}`;

    return `/* Arbitrary Utility Class */\nclassName="${arbitrary}"\n\n/* Tailwind v4 @theme / CSS */\n${themeVar}`;
  }

  if (format === 'variable') {
    const varName =
      mode === 'box'
        ? '--shadow-elevation'
        : mode === 'neumorphism'
        ? '--shadow-neumorphism'
        : mode === 'text'
        ? '--shadow-text'
        : '--shadow-drop';

    if (!multiline) {
      return `:root { ${varName}: ${cssValueSingle}; } .shadow-element { ${propName}: var(${varName}); }`;
    }
    return `:root {\n  ${varName}: ${cssValue};\n}\n\n.shadow-element {\n  ${propName}: var(${varName});\n}`;
  }

  if (format === 'react') {
    if (mode === 'neumorphism') {
      const neu = computeNeumorphism(neuConfig);
      if (!multiline) {
        return `style={{ borderRadius: '${neuConfig.radius}px', background: '${neu.background}', boxShadow: '${cssValueSingle}' }}`;
      }
      return `style={{\n  borderRadius: '${neuConfig.radius}px',\n  background: '${neu.background}',\n  boxShadow: '${cssValueSingle}',\n}}`;
    }
    if (!multiline) {
      return `style={{ ${reactProp}: '${cssValueSingle}' }}`;
    }
    return `style={{\n  ${reactProp}: '${cssValueSingle}',\n}}`;
  }

  return '';
}

function splitTopLevelCommas(str) {
  const parts = [];
  let depth = 0;
  let current = '';
  for (let i = 0; i < str.length; i += 1) {
    const ch = str[i];
    if (ch === '(') depth += 1;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    if (ch === ',' && depth === 0) {
      if (current.trim()) parts.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function parseColorToken(str) {
  const rgbaMatch = str.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
  if (rgbaMatch) {
    const r = Number(rgbaMatch[1]);
    const g = Number(rgbaMatch[2]);
    const b = Number(rgbaMatch[3]);
    const a = rgbaMatch[4] !== undefined ? Number(rgbaMatch[4]) : 1;
    return {
      color: rgbToHex(r, g, b),
      opacity: Math.max(0, Math.min(1, a)),
      rest: str.replace(rgbaMatch[0], '').trim(),
    };
  }
  const hexMatch = str.match(/#([0-9a-fA-F]{3,8})/);
  if (hexMatch) {
    let hex = hexMatch[1];
    let opacity = 1;
    if (hex.length === 8) {
      opacity = parseInt(hex.slice(6, 8), 16) / 255;
      hex = hex.slice(0, 6);
    } else if (hex.length === 3) {
      hex = hex
        .split('')
        .map((c) => c + c)
        .join('');
    }
    return {
      color: `#${hex.slice(0, 6).toUpperCase()}`,
      opacity: Number(opacity.toFixed(2)),
      rest: str.replace(hexMatch[0], '').trim(),
    };
  }
  return { color: '#0F172A', opacity: 0.2, rest: str };
}

export function parseCssShadowImport(rawInput) {
  if (!rawInput || typeof rawInput !== 'string') return null;
  const cleaned = rawInput.trim().replace(/;$/, '').trim();
  if (!cleaned) return null;

  if (/drop-shadow\s*\(/i.test(cleaned)) {
    const matches = [...cleaned.matchAll(/drop-shadow\(([^()]*(?:\([^()]*\)[^()]*)*)\)/gi)];
    if (!matches.length) return null;
    const layers = matches.slice(0, 4).map((m, idx) => {
      const inner = m[1].trim();
      const { color, opacity, rest } = parseColorToken(inner);
      const nums = (rest.match(/-?[\d.]+/g) || []).map(Number);
      return {
        id: `imp-drop-${Date.now()}-${idx}`,
        x: nums[0] ?? 0,
        y: nums[1] ?? 8,
        blur: Math.max(0, nums[2] ?? 12),
        color,
        opacity,
        visible: true,
      };
    });
    return { mode: 'drop', layers };
  }

  let mode = 'box';
  let value = cleaned;
  if (/^text-shadow\s*:/i.test(cleaned)) {
    mode = 'text';
    value = cleaned.replace(/^text-shadow\s*:/i, '').trim();
  } else if (/^box-shadow\s*:/i.test(cleaned)) {
    mode = 'box';
    value = cleaned.replace(/^box-shadow\s*:/i, '').trim();
  } else if (/^filter\s*:/i.test(cleaned)) {
    return null;
  }

  const segments = splitTopLevelCommas(value);
  if (!segments.length) return null;

  const layers = segments.slice(0, 6).map((seg, idx) => {
    let working = seg;
    const inset = /\binset\b/i.test(working);
    working = working.replace(/\binset\b/gi, '').trim();
    const { color, opacity, rest } = parseColorToken(working);
    const nums = (rest.match(/-?[\d.]+/g) || []).map(Number);

    if (mode === 'text') {
      return {
        id: `imp-text-${Date.now()}-${idx}`,
        x: nums[0] ?? 0,
        y: nums[1] ?? 2,
        blur: Math.max(0, nums[2] ?? 4),
        color,
        opacity,
        visible: true,
      };
    }

    return {
      id: `imp-box-${Date.now()}-${idx}`,
      x: nums[0] ?? 0,
      y: nums[1] ?? 4,
      blur: Math.max(0, nums[2] ?? 12),
      spread: nums[3] ?? 0,
      color,
      opacity,
      inset,
      visible: true,
    };
  });

  return { mode, layers };
}

export function diagnoseShadow({ mode, stageBg, boxLayers, dropLayers }) {
  if (mode !== 'box' && mode !== 'drop') return null;
  const layers = (mode === 'box' ? boxLayers : dropLayers).filter((l) => l.visible !== false);
  if (!layers.length) return null;

  const stageLum = getLuminance(stageBg);
  const isDarkStage = stageBg !== 'transparent' && stageLum < 0.18;

  if (isDarkStage) {
    const allVeryDark = layers.every((l) => getLuminance(l.color) < 0.08 && !l.inset);
    if (allVeryDark) {
      return {
        type: 'dark-invisible',
        severity: 'warn',
      };
    }
  } else {
    const maxOpacity = Math.max(...layers.map((l) => l.opacity));
    const hasBlur = layers.some((l) => l.blur >= 4);
    if (maxOpacity > 0.45 && hasBlur) {
      return {
        type: 'light-harsh',
        severity: 'warn',
      };
    }
  }
  return null;
}

export function generateHarmonicRandom() {
  const palettes = [
    {
      name: 'Soft Layered',
      layers: generateRealisticLayers({
        elevation: Math.floor(Math.random() * 6) + 3,
        lightX: Number(((Math.random() - 0.5) * 0.8).toFixed(2)),
        lightY: Number((-0.4 - Math.random() * 0.5).toFixed(2)),
        softness: Number((0.85 + Math.random() * 0.45).toFixed(2)),
        baseColor: ['#1E293B', '#312E81', '#1E3A5F', '#292524'][Math.floor(Math.random() * 4)],
        tintSaturation: 25 + Math.floor(Math.random() * 30),
      }),
    },
    {
      name: 'Crisp Studio',
      layers: [
        { id: `rnd-1-${Date.now()}`, x: 0, y: 0, blur: 0, spread: 1, color: '#0F172A', opacity: 0.09, inset: false, visible: true },
        { id: `rnd-2-${Date.now()}`, x: 0, y: 8, blur: 20, spread: -4, color: '#1E293B', opacity: 0.14, inset: false, visible: true },
        { id: `rnd-3-${Date.now()}`, x: 0, y: 20, blur: 40, spread: -10, color: '#334155', opacity: 0.12, inset: false, visible: true },
      ],
    },
    {
      name: 'Offset Accent',
      layers: [
        { id: `rnd-4-${Date.now()}`, x: 0, y: 0, blur: 0, spread: 1.5, color: '#111520', opacity: 0.9, inset: false, visible: true },
        {
          id: `rnd-5-${Date.now()}`,
          x: 5,
          y: 5,
          blur: 0,
          spread: 0,
          color: ['#3B52D4', '#1D7A5C', '#A87216', '#111520'][Math.floor(Math.random() * 4)],
          opacity: 0.9,
          inset: false,
          visible: true,
        },
      ],
    },
  ];
  return palettes[Math.floor(Math.random() * palettes.length)].layers;
}

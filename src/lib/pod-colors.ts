const COLOR_MAP: Record<string, string> = {
  black: "#1a1a1a",
  "black carbon": "#2b2b2b",
  "black shadow": "#1f1f1f",
  "black warrior": "#111111",
  "black leather": "#2a2420",
  "platinum black": "#3a3a3a",
  brown: "#7a5c3e",
  "brown leather": "#6b4a32",
  "brown wood": "#8b6914",
  "brown python": "#5c4033",
  "light brown shadow": "#a08060",
  "amber orange": "#e07b20",
  "coral pink": "#f08080",
  "rose pink": "#e8a0b0",
  "pink silk": "#f4c2c2",
  "pink ripple": "#f0a8c0",
  "light pink": "#f8c8d8",
  "dream purple": "#7b4fa0",
  "light purple": "#b19cd9",
  "purple silk": "#9b6bb3",
  "green python": "#2d5a3d",
  "jungle green": "#228b22",
  "green ripple": "#4caf7a",
  "ocean blue": "#1e6f9f",
  "sky blue": "#5dade2",
  "blue python": "#2c4a6e",
  "blue ripple": "#3a7ca5",
  "metal blue": "#4a6fa5",
  "light blue": "#87ceeb",
  "mist blue": "#a8c8e8",
  "titanium blue": "#5a7a9a",
  "titanium grey": "#8a9098",
  "titanium silk": "#b8bcc4",
  "silver carbon": "#b0b4b8",
  "metal silver": "#c0c4c8",
  "platinum grey": "#9a9ea4",
  "dark shadow": "#3d3d3d",
  "race red": "#c41e3a",
  "pro carbon": "#4a4a4a",
  white: "#f0f0f0",
  "mist white": "#f5f5f0",
};

function hashHue(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = value.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash) % 360;
}

export function getPodColorStyle(colorName: string): {
  background: string;
  border: string;
} {
  const key = colorName.trim().toLowerCase();
  const mapped = COLOR_MAP[key];

  if (mapped) {
    const isLight = ["white", "mist white", "light pink", "light blue", "mist blue", "silver carbon", "metal silver", "platinum grey", "titanium silk"].includes(key);
    return {
      background: mapped,
      border: isLight ? "rgba(0,0,0,0.15)" : "rgba(255,255,255,0.12)",
    };
  }

  const hue = hashHue(key);
  return {
    background: `hsl(${hue} 42% 42%)`,
    border: "rgba(255,255,255,0.12)",
  };
}

export function formatPodColorLabel(colorName: string): string {
  return colorName.trim().toUpperCase();
}

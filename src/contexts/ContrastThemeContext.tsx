import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  ACTION_PALETTES,
  type ActionPaletteId,
  DEFAULT_ACTION_PALETTE,
  type FrameColor,
  HIGH_CONTRAST_FRAME
} from '@/configs/theme/actionPalettes';

/** `neutral`: the grey of the palette, following light and dark. `deep`: the dark tone of the palette. */
export type FrameStyle = 'neutral' | 'deep';

/** What a member chooses in Configuración → Apariencia; it is saved on the device. */
export interface AppearanceChoice {
  palette: ActionPaletteId;
  frame: FrameStyle;
  /** For the chute, under the sun. */
  highContrast: boolean;
}

/** The choice plus the colours of the frame. An empty colour means "the one of the theme". */
export interface ContrastSettings extends AppearanceChoice {
  enabled: boolean;
  headerBg: string;
  headerText: string;
  asideBg: string;
  asideText: string;
}

export const DEFAULT_APPEARANCE: AppearanceChoice = { palette: DEFAULT_ACTION_PALETTE, frame: 'neutral', highContrast: false };

// v3: palette and frame replaced the free colours; earlier saved presets are dropped once.
const LOCAL_STORAGE_KEY = 'fuse_header_aside_contrast_v3';

function frameColor({ palette, frame, highContrast }: AppearanceChoice): FrameColor | null {
  if (highContrast) return HIGH_CONTRAST_FRAME;
  return frame === 'deep' ? ACTION_PALETTES[palette].deepFrame : null;
}

function toSettings(choice: AppearanceChoice): ContrastSettings {
  const color = frameColor(choice);
  return {
    ...choice,
    enabled: color !== null,
    headerBg: color?.background ?? '',
    headerText: color?.text ?? '',
    asideBg: color?.background ?? '',
    asideText: color?.text ?? ''
  };
}

/** A saved value nobody recognises (an older version, a palette that left) falls back to the default. */
function readSaved(): AppearanceChoice {
  try {
    const saved = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) ?? '{}') as Partial<AppearanceChoice>;
    return {
      palette: saved.palette && saved.palette in ACTION_PALETTES ? saved.palette : DEFAULT_APPEARANCE.palette,
      frame: saved.frame === 'deep' ? 'deep' : 'neutral',
      highContrast: saved.highContrast === true
    };
  } catch {
    return DEFAULT_APPEARANCE;
  }
}

interface ContrastThemeContextType {
  settings: ContrastSettings;
  updateAppearance: (change: Partial<AppearanceChoice>) => void;
  resetToDefault: () => void;
}

const ContrastThemeContext = createContext<ContrastThemeContextType>({
  settings: toSettings(DEFAULT_APPEARANCE),
  updateAppearance: () => undefined,
  resetToDefault: () => undefined
});

/** The palette and frame of the app. The theme reads them (`fuseThemeHooks`); no CSS is overridden here. */
export function ContrastThemeProvider({ children }: { children: ReactNode }) {
  const [choice, setChoice] = useState<AppearanceChoice>(readSaved);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(choice));
    } catch (error) {
      console.error('Error saving the appearance:', error);
    }
  }, [choice]);

  const updateAppearance = useCallback((change: Partial<AppearanceChoice>) => setChoice((prev) => ({ ...prev, ...change })), []);
  const resetToDefault = useCallback(() => setChoice(DEFAULT_APPEARANCE), []);
  const value = useMemo(
    () => ({ settings: toSettings(choice), updateAppearance, resetToDefault }),
    [choice, updateAppearance, resetToDefault]
  );

  return <ContrastThemeContext.Provider value={value}>{children}</ContrastThemeContext.Provider>;
}

export const useContrastTheme = () => useContext(ContrastThemeContext);

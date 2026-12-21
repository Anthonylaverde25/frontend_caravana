import { createContext, useContext } from 'react';
import type { Map as MapLibreMap } from 'maplibre-gl';

/** The loaded map, shared with the layers and controls rendered inside FieldMap. */
export const FieldMapContext = createContext<MapLibreMap | null>(null);

/** The map once its style loaded; null before that (or when the map is unavailable). */
export const useFieldMap = () => useContext(FieldMapContext);

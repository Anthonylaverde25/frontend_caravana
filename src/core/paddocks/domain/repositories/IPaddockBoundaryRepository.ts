import { DrawnBoundary, GeoRing, PaddockBoundaryMap } from '../entities/PaddockBoundary';

export interface IPaddockBoundaryRepository {
	list(): Promise<PaddockBoundaryMap>;
	/** Draws or redraws; the backend validates the ring and returns the official measures. */
	draw(paddockId: number, ring: GeoRing): Promise<DrawnBoundary>;
	/** Removes the outline; the paddock and its declared hectares stay. */
	remove(paddockId: number): Promise<void>;
}

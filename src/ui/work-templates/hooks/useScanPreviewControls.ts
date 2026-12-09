import { useState } from 'react';

/**
 * View state of the scanned document: the side panel (shown, zoom, rotation) and the full-screen
 * modal, which opens at the zoom and rotation the side panel had.
 */
export function useScanPreviewControls() {
	const [showPreview, setShowPreview] = useState(true);
	const [zoomLevel, setZoomLevel] = useState(1);
	const [rotation, setRotation] = useState(0);

	const [isModalOpen, setIsModalOpen] = useState(false);
	const [modalZoomLevel, setModalZoomLevel] = useState(1);
	const [modalRotation, setModalRotation] = useState(0);

	return {
		showPreview,
		show: () => setShowPreview(true),
		hide: () => setShowPreview(false),

		zoomLevel,
		rotation,
		zoomIn: () => setZoomLevel((z) => Math.min(z + 0.25, 2.5)),
		zoomOut: () => setZoomLevel((z) => Math.max(z - 0.25, 0.5)),
		rotate: () => setRotation((r) => (r + 90) % 360),

		isModalOpen,
		modalZoomLevel,
		modalRotation,
		openModal: () => {
			setModalZoomLevel(zoomLevel);
			setModalRotation(rotation);
			setIsModalOpen(true);
		},
		closeModal: () => setIsModalOpen(false),
		modalZoomIn: () => setModalZoomLevel((z) => Math.min(z + 0.25, 3.5)),
		modalZoomOut: () => setModalZoomLevel((z) => Math.max(z - 0.25, 0.5)),
		modalRotate: () => setModalRotation((r) => (r + 90) % 360),
		modalReset: () => {
			setModalZoomLevel(1);
			setModalRotation(0);
		},

		/** A new document starts straight and unzoomed, in the panel and in the modal. */
		resetView: () => {
			setZoomLevel(1);
			setRotation(0);
			setModalZoomLevel(1);
			setModalRotation(0);
		}
	};
}

export type ScanPreviewControls = ReturnType<typeof useScanPreviewControls>;

/* Characterization of reading the image of a provider document. */
import { AxiosError, CanceledError } from 'axios';
import { beforeEach, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ post: vi.fn(), notice: vi.fn(), pick: vi.fn(), lines: vi.fn(), header: vi.fn() }));

vi.mock('react', async (original) => {
	const actual = await original<{ default: object }>();
	const { reactHooks } = await import('@/utils/testing/hookHarness');

	return { ...actual, ...reactHooks, default: { ...actual.default, ...reactHooks } };
});
vi.mock('@tanstack/react-query', async () => (await import('@/utils/testing/hookHarness')).queryHooks(vi.fn()));
vi.mock('notistack', () => ({
	useSnackbar: () => ({ enqueueSnackbar: (text: string, o: { variant: string }) => h.notice(o.variant, text) })
}));
vi.mock('@/utils/axios', () => ({ default: { post: h.post } }));
vi.mock('@/core/fiscal/infrastructure/mappers/ProviderRecognitionMapper', () => ({
	ProviderRecognitionMapper: { toDomain: (raw: unknown) => raw }
}));
vi.mock('@/features/partners/hooks/usePartners', () => ({ usePartners: () => ({ data: [] }) }));
vi.mock('@/features/partners/hooks/useUpdatePartnerRoles', () => ({
	useUpdatePartnerRoles: () => ({ mutate: vi.fn(), isPending: false })
}));

import { render, settle, unmount } from '@/utils/testing/hookHarness';
import { useImageRecognition } from './useImageRecognition';

const draw = () => render(() => useImageRecognition(null, h.pick, h.lines, h.header));
const photo = new File(['x'], 'factura.png', { type: 'image/png' });
const read = async (file = photo) => {
	draw().start(file);
	await settle();

	return h.notice.mock.calls.splice(0);
};

beforeEach(() => {
	vi.resetAllMocks();
	unmount();
	vi.stubGlobal('URL', { createObjectURL: () => 'blob:x', revokeObjectURL: vi.fn() });
});

it('sends the image and picks the provider it recognised', async () => {
	const result = { status: 'MATCHED', provider: { id: 4 }, lines: [{ n: 1 }] };
	h.post.mockResolvedValue({ data: result });
	expect(await read()).toEqual([]);

	const [path, form, options] = h.post.mock.calls[0];
	expect([path, (form as FormData).get('document'), options.timeout]).toEqual([
		'/fiscal-documents/read-image',
		photo,
		220000
	]);
	expect([h.pick.mock.calls, h.lines.mock.calls, h.header.mock.calls]).toEqual([[[4]], [[[{ n: 1 }]]], [[result]]]);
	expect(draw()).toMatchObject({ recognition: result, reading: false, previewUrl: 'blob:x' });
});

it('does not send a file it cannot read', async () => {
	expect(await read(new File(['x'], 'a.txt', { type: 'text/plain' }))).toEqual([
		['warning', 'El comprobante tiene que ser una imagen (PNG, JPG, WEBP, AVIF) o un PDF.']
	]);
	expect(h.post).not.toHaveBeenCalled();
});

it('says why it could not be read, and nothing when it was cancelled', async () => {
	const refused = (data: object) => Object.assign(new AxiosError('HTTP 422'), { response: { data } });

	for (const [failure, said] of [
		[refused({ message: 'Mal.', errors: { document: ['Muy pesado.'] } }), 'Muy pesado.'],
		[refused({ message: 'Sin servicio.' }), 'Sin servicio.'],
		[new AxiosError('Network Error'), 'No se pudo leer la imagen.']
	] as const) {
		h.post.mockRejectedValueOnce(failure);
		expect(await read()).toEqual([['error', said]]);
	}

	h.post.mockRejectedValueOnce(new CanceledError());
	expect(await read()).toEqual([]);
});

/* Characterization of accepting an invitation, as a veterinarian and as a member. */
import { beforeEach, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), navigate: vi.fn() }));

vi.mock('react', async (original) => {
	const actual = await original<{ default: object }>();
	const { reactHooks } = await import('@/utils/testing/hookHarness');

	return { ...actual, ...reactHooks, default: { ...actual.default, ...reactHooks } };
});
vi.mock('react-router', () => ({ useNavigate: () => h.navigate, useParams: () => ({ token: 'abc' }) }));
vi.mock('@/utils/axios', () => ({ default: { get: h.get, post: h.post } }));
vi.mock('./MemberPersonFields', () => ({
	default: 'Person',
	EMPTY_MEMBER_PERSON: { first_name: '', last_name: '', phone: '' }
}));

import { nodesOf, render, settle, textOf, unmount } from '@/utils/testing/hookHarness';
import InvitationAcceptView from './InvitationAcceptView';

const draw = () => nodesOf(render(() => (InvitationAcceptView as (p: object) => unknown)({})));
const field = (label: string) => draw().find((n) => n.props?.label === label)?.props;
const write = (label: string, value: string) => (field(label)!.onChange as (e: object) => void)({ target: { value } });
const alerts = () =>
	draw()
		.filter((n) => n.props?.severity)
		.map((n) => [n.props.severity, textOf(n.props.children)]);
const button = () => draw().find((n) => 'onClick' in n.props && /Activar|Activando/.test(textOf(n.props.children)));
const submit = async () => {
	(button()!.props.onClick as () => void)();
	await settle();
	await settle();
};
const open = async (invitation: object | null) => {
	unmount();
	h.get.mockResolvedValue({ data: { data: invitation } });
	draw();
	await settle();
	await settle();
};
const veterinarian = {
	kind: 'veterinarian',
	email: 'vet@campo.test',
	veterinarian_name: 'Vet Uno',
	license_number: '123',
	expires_at: '30/12/2026'
};

beforeEach(() => vi.resetAllMocks());

it('gives a veterinarian their access with the name and password they chose', async () => {
	await open(veterinarian);
	expect(h.get.mock.calls).toEqual([['/invitations/abc']]);
	expect([field('Nombre')!.value, field('Correo')!.value]).toEqual(['Vet Uno', 'vet@campo.test']);
	write('Contraseña', 'corta');
	write('Repetir contraseña', 'corta');
	expect([button()!.props.disabled, field('Repetir contraseña')!.helperText]).toEqual([
		true,
		'Las contraseñas no coinciden.'
	]);
	write('Contraseña', 'larga-123');
	expect(button()!.props.disabled).toBe(true);
	write('Repetir contraseña', 'larga-123');
	write('Nombre', 'Vet Dos');
	expect([button()!.props.disabled, field('Repetir contraseña')!.helperText]).toEqual([false, undefined]);
	h.post.mockResolvedValue({});
	await submit();
	expect(h.post.mock.calls).toEqual([
		['/invitations/abc/accept', { name: 'Vet Dos', password: 'larga-123', password_confirmation: 'larga-123' }]
	]);
	expect(alerts()[0][1]).toContain('Ya puede entrar con vet@campo.test');
});

it('joins a member to the company with who they are', async () => {
	await open({ ...veterinarian, kind: 'member', company_name: 'El Bajo', role_name: 'Encargado' });

	const person = { first_name: 'A', last_name: 'B', phone: '1' };
	(draw().find((n) => n.type === 'Person')!.props.onChange as (p: object) => void)(person);
	write('Contraseña', 'larga-123');
	write('Repetir contraseña', 'larga-123');
	h.post.mockResolvedValue({});
	await submit();
	expect(h.post.mock.calls[0][1]).toEqual({
		...person,
		password: 'larga-123',
		password_confirmation: 'larga-123'
	});
	expect(alerts()[0][1]).toContain('Ya podés entrar a El Bajo');
	(draw().find((n) => textOf(n.props.children) === 'Iniciar sesión')!.props.onClick as () => void)();
	expect(h.navigate).toHaveBeenCalledWith('/sign-in');
});

it('says why the invitation, or its acceptance, was refused', async () => {
	for (const [failure, said] of [
		[{ response: { data: { message: 'Venció ayer.' } } }, 'Venció ayer.'],
		[new Error('Network'), 'Esta invitación ya fue utilizada o venció. Solicite una nueva al establecimiento.']
	] as const) {
		unmount();
		h.get.mockRejectedValueOnce(failure);
		draw();
		await settle();
		await settle();
		expect(alerts()).toEqual([['error', said]]);
	}

	await open(veterinarian);
	write('Contraseña', 'larga-123');
	write('Repetir contraseña', 'larga-123');

	for (const [failure, said] of [
		[{ response: { data: { message: 'Correo en uso.' } } }, 'Correo en uso.'],
		[new Error('Network'), 'No se pudo activar el acceso. Intente de nuevo.']
	] as const) {
		h.post.mockRejectedValueOnce(failure);
		await submit();
		expect(alerts().at(-1)).toEqual(['error', said]);
		expect(button()!.props.disabled).toBe(false);
	}
});

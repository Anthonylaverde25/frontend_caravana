import axiosInstance from '@/utils/axios';
import type { Invitation, InvitationAcceptance } from '../../domain/entities/Invitation';
import { InvitationRejectedError } from '../../domain/errors/InvitationErrors';
import type { IInvitationRepository } from '../../domain/repositories/IInvitationRepository';

const answerOf = async <T>(request: Promise<{ data: T }>): Promise<T> => {
	try {
		return (await request).data;
	} catch (error) {
		const body = (error as { response?: { data?: { message?: string } } } | null)?.response?.data;

		throw new InvitationRejectedError(body?.message ?? null);
	}
};

export class ApiInvitationRepository implements IInvitationRepository {
	async find(token: string): Promise<Invitation | null> {
		const answer = await answerOf(axiosInstance.get<{ data: Invitation }>(`/invitations/${token}`));

		return answer?.data ?? null;
	}

	async accept(token: string, acceptance: InvitationAcceptance): Promise<void> {
		await answerOf(axiosInstance.post(`/invitations/${token}/accept`, acceptance));
	}
}

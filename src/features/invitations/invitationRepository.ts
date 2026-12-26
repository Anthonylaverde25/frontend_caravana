import type { IInvitationRepository } from '@/core/invitations/domain/repositories/IInvitationRepository';
import { ApiInvitationRepository } from '@/core/invitations/infrastructure/repositories/ApiInvitationRepository';

export const invitationRepository: IInvitationRepository = new ApiInvitationRepository();

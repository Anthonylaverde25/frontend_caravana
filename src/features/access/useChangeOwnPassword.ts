import { useMutation } from '@tanstack/react-query';
import axiosInstance from '@/utils/axios';

export interface ChangePasswordPayload {
	current_password: string;
	password: string;
	password_confirmation: string;
}

/** The signed-in user replaces their password; it also ends a provisional one. */
export function useChangeOwnPassword() {
	return useMutation({
		mutationFn: async (payload: ChangePasswordPayload) => {
			await axiosInstance.post('/me/password', payload);
		}
	});
}

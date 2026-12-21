import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import axiosInstance from '@/utils/axios';

/** "Volver a la propuesta": the breed of an animal born here, recalculated from its parents. */
export function useRevertCalfBreed() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (caravanId: number) => (await axiosInstance.post(`/caravans/${caravanId}/breed/proposal`)).data,
		onSuccess: (_data, caravanId) => {
			queryClient.invalidateQueries({ queryKey: ['caravan-detail', caravanId] });
			queryClient.invalidateQueries({ queryKey: ['caravans'] });
			toast.success('Raza recalculada por sus padres');
		}
	});
}

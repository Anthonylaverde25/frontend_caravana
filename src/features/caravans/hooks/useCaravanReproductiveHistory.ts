import { useQuery } from '@tanstack/react-query';
import { ApiCaravanRepository } from '@/core/caravans/infrastructure/repositories/ApiCaravanRepository';
import useSession from '@/hooks/useSession';

const caravanRepository = new ApiCaravanRepository();

/**
 * A female's reproductive history: her services with their verdict and her pregnancies with how
 * they ended, newest first.
 */
export function useCaravanReproductiveHistory(caravanId: number | null) {
	const { activeCompanyId } = useSession();

	return useQuery({
		queryKey: ['caravan-reproductive-history', activeCompanyId, caravanId],
		queryFn: () => caravanRepository.getReproductiveHistory(caravanId as number),
		enabled: !!caravanId && !!activeCompanyId,
		staleTime: 1000 * 60 * 2
	});
}

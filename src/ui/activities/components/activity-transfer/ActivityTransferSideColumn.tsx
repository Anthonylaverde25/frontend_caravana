import { Paper, Stack, Typography } from '@mui/material';
import EmployeeAssigneeSelect from '@/components/employees/EmployeeAssigneeSelect';
import { sectionTitleSx } from '@/ui/weaning-orders/components/form/formStyles';
import ActivityTransferSourceCard, { type TransferSourceBatch } from './ActivityTransferSourceCard';
import ActivityTransferCategoryCard from './ActivityTransferCategoryCard';
import ActivityTransferDestinationCard from './ActivityTransferDestinationCard';
import ActivityTransferFactsCard, { type TransferFacts } from './chute/ActivityTransferFactsCard';
import type { ActivityTotals, CategoryCount } from './activityTransfer';

interface ActivityTransferSideColumnProps {
	batch: TransferSourceBatch;
	headCount: number;
	categories: CategoryCount[];
	totals: { activities: ActivityTotals[]; missing: number };
	atChute: boolean;
	/** Absent when registering: what already happened has no chute left to decide at. */
	onAtChuteChange?: (value: boolean) => void;
	/** Registering: "4. El hecho". */
	facts?: { value: TransferFacts; today: string; onChange: (patch: Partial<TransferFacts>) => void };
	/** Issuing an order: optional staff member assigned to execute it in the field. */
	assignee?: { value: number | null; onChange: (employeeId: number | null) => void };
}

/** The left column of the transfer sheet: where from, what it holds, where it goes and, when registering, the fact. */
export default function ActivityTransferSideColumn({
	batch,
	headCount,
	categories,
	totals,
	atChute,
	onAtChuteChange,
	facts,
	assignee
}: ActivityTransferSideColumnProps) {
	return (
		<Stack spacing={2.5}>
			<ActivityTransferSourceCard
				batch={batch}
				headCount={headCount}
			/>
			<ActivityTransferCategoryCard
				categories={categories}
				atChute={atChute}
				onAtChuteChange={onAtChuteChange}
			/>
			<ActivityTransferDestinationCard totals={totals} />
			{facts ? (
				<ActivityTransferFactsCard
					facts={facts.value}
					today={facts.today}
					onChange={facts.onChange}
				/>
			) : (
				assignee && (
					<Paper
						variant="outlined"
						sx={{ p: 2, borderRadius: '8px' }}
					>
						<Typography sx={{ ...sectionTitleSx, mb: 1.5 }}>4. Responsable</Typography>
						<EmployeeAssigneeSelect
							size="small"
							label="Responsable de campo (opcional)"
							value={assignee.value}
							onChange={assignee.onChange}
						/>
					</Paper>
				)
			)}
		</Stack>
	);
}

/**
 * An animal in a batch whose type no longer receives its category or sex (GET /batches/out-of-type):
 * its category changed inside the batch, or it entered before the rule existed. A pending, resolved
 * by moving it to one of the batches that receive it.
 */
export interface AnimalOutOfBatchType {
	caravan_id: number;
	identification: string;
	sex: 'M' | 'H';
	category_id: number | null;
	/** "Novillito", "Ternero hembra". */
	category: string;
	batch_id: number;
	batch_name: string;
	batch_type_name: string;
	/** Own active batches of a type that names its category. */
	batches_that_receive_it: { id: number; name: string }[];
}

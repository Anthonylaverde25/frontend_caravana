import { Stack, TextField } from '@mui/material';

export interface MemberPerson {
  first_name: string;
  last_name: string;
  phone: string;
}

export const EMPTY_MEMBER_PERSON: MemberPerson = { first_name: '', last_name: '', phone: '' };

interface Props {
  value: MemberPerson;
  onChange: (value: MemberPerson) => void;
}

const fieldSx = { bgcolor: 'action.hover' };

/** Who joins the staff: a member's invitation registers the person as an employee of the company. */
export default function MemberPersonFields({ value, onChange }: Props) {
  const set = (key: keyof MemberPerson) => (e: React.ChangeEvent<HTMLInputElement>) =>
    onChange({ ...value, [key]: e.target.value });

  return (
    <>
      <Stack direction="row" spacing={2}>
        <TextField label="Nombre" value={value.first_name} onChange={set('first_name')} variant="filled" size="small" fullWidth sx={fieldSx} />
        <TextField label="Apellido" value={value.last_name} onChange={set('last_name')} variant="filled" size="small" fullWidth sx={fieldSx} />
      </Stack>
      <TextField label="Teléfono" value={value.phone} onChange={set('phone')} variant="filled" size="small" fullWidth sx={fieldSx} />
    </>
  );
}

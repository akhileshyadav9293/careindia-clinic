import { Select } from '@/components/ui/Select';

export function RoleSelector({ roles, value, onChange, disabled = false, id = 'role-selector' }) {
  return (
    <Select id={id} value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled}>
      {roles.map((role) => (
        <option key={role.id} value={role.id}>
          {role.name} {role.isSystem ? '(Default)' : '(Custom)'}
        </option>
      ))}
    </Select>
  );
}

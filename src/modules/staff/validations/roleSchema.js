import { z } from 'zod';

export const roleSchema = z.object({
  name: z.string().trim().min(2, 'Role name is required'),
  description: z.string().trim().min(4, 'Role description is required'),
});

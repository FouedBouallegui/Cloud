import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { DetailsModal } from './DetailsModal';
import { Button } from '../ui/Button';
import type { FormOptions } from '../../api/modules/academic';

const baseSchema = z.object({
  name: z.string().optional(),
  email: z.string().email('Enter a valid email').optional().or(z.literal('')),
  phone: z.string().optional(),
  capacity: z.string().optional(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  dateOfBirth: z.string().optional(),
  gender: z.string().optional(),
  classId: z.string().optional(),
  parentId: z.string().optional(),
  levelId: z.string().optional(),
  academicYearId: z.string().optional(),
  origin: z.string().optional(),
  enrollmentType: z.string().optional(),
  status: z.string().optional(),
  subjects: z.string().optional(),
  workloadHours: z.string().optional(),
  teacherId: z.string().optional()
});

type FormValues = z.infer<typeof baseSchema>;

export function ResourceFormModal({ open, collection, initial, options, loading, onClose, onSubmit }: {
  open: boolean;
  collection: 'students' | 'teachers' | 'classes';
  initial?: Record<string, unknown> | null;
  options?: FormOptions;
  loading?: boolean;
  onClose: () => void;
  onSubmit: (data: Record<string, unknown>) => void;
}) {
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(baseSchema),
    defaultValues: {
      ...Object.fromEntries(Object.entries(initial || {}).map(([key, value]) => [key, Array.isArray(value) ? value.join(', ') : String(value ?? '')])) as FormValues,
      capacity: initial?.capacity ? String(initial.capacity) : '',
      workloadHours: initial?.workloadHours ? String(initial.workloadHours) : ''
    }
  });
  const title = `${initial ? 'Edit' : 'Add'} ${collection.slice(0, -1)}`;
  const field = (name: keyof FormValues, label: string, type = 'text', required = false) => (
    <label className="block text-sm font-semibold">{label}{required && <span className="text-danger"> *</span>}
      <input {...register(name)} type={type} className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm" />
      {errors[name] && <span className="mt-1 block text-xs text-danger">{errors[name]?.message}</span>}
    </label>
  );
  return <DetailsModal open={open} title={title} onClose={onClose}>
    <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit((values) => onSubmit({
      ...values,
      capacity: values.capacity ? Number(values.capacity) : undefined,
      workloadHours: values.workloadHours ? Number(values.workloadHours) : undefined,
      subjects: values.subjects ? values.subjects.split(',').map((item) => item.trim()).filter(Boolean) : undefined
    }))}>
      {collection === 'students' && <>{field('firstName', 'First name', 'text', true)}{field('lastName', 'Last name', 'text', true)}{field('dateOfBirth', 'Date of birth', 'date', true)}{field('origin', 'City / origin')}{field('gender', 'Gender')}{field('enrollmentType', 'Enrollment type')}{field('status', 'Status')}{<label className="block text-sm font-semibold">Class<select {...register('classId')} className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm"><option value="">Select class</option>{options?.classes.map((item) => <option value={item.id} key={item.id}>{String(item.name)}</option>)}</select></label>}<label className="block text-sm font-semibold">Parent<select {...register('parentId')} className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm"><option value="">No parent linked</option>{options?.parents.map((item) => <option value={item.id} key={item.id}>{String(item.name)}</option>)}</select></label></>}
      {collection === 'teachers' && <>{field('name', 'Full name', 'text', true)}{field('email', 'Email', 'email', true)}{field('phone', 'Phone')}{field('subjects', 'Subjects (comma separated)')}{field('workloadHours', 'Weekly hours', 'number')}</>}
      {collection === 'classes' && <>{field('name', 'Class name', 'text', true)}{field('capacity', 'Capacity', 'number', true)}<label className="block text-sm font-semibold">Level<select {...register('levelId')} className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm"><option value="">Select level</option>{options?.levels.map((item) => <option value={item.id} key={item.id}>{String(item.name)}</option>)}</select></label><label className="block text-sm font-semibold">Academic year<select {...register('academicYearId')} className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm"><option value="">Select year</option>{options?.academicYears.map((item) => <option value={item.id} key={item.id}>{String(item.label)}</option>)}</select></label><label className="block text-sm font-semibold">Main teacher<select {...register('teacherId')} className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm"><option value="">Select teacher</option>{options?.teachers.map((item) => <option value={item.id} key={item.id}>{String(item.name)}</option>)}</select></label></>}
      <div className="col-span-full flex justify-end gap-3 border-t border-line pt-4"><Button type="button" variant="outline" onClick={onClose}>Cancel</Button><Button disabled={loading} type="submit">{loading ? 'Saving...' : initial ? 'Save changes' : 'Create'}</Button></div>
    </form>
  </DetailsModal>;
}

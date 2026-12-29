import { useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { FileText, LoaderCircle, Save } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { FormField } from '@/modules/patients/components/FormField';
import { EXPENSE_PAYMENT_METHODS } from '@/modules/expenses/data/expenseData';
import { expenseSchema } from '@/modules/expenses/validations/expenseSchema';
import { useExpenseStore } from '@/store/expenseStore';

export function ExpenseForm({ expense, onSubmit }) {
  const navigate = useNavigate();
  const allCategories = useExpenseStore((state) => state.categories);
  const categories = useMemo(() => allCategories.filter((c) => c.active), [allCategories]);

  const form = useForm({
    resolver: zodResolver(expenseSchema),
    defaultValues: expense
      ? {
          title: expense.title,
          category: expense.category,
          description: expense.description || '',
          amount: expense.amount,
          expenseDate: expense.expenseDate,
          dueDate: expense.dueDate,
          paymentMethod: expense.paymentMethod,
          vendorName: expense.vendorName,
          referenceNumber: expense.referenceNumber || '',
          attachmentName: expense.attachmentName || '',
          notes: expense.notes || '',
          status: expense.status === 'Draft' ? 'Draft' : 'Pending Approval',
        }
      : {
          title: '',
          category: categories[0]?.name || 'Other Expenses',
          description: '',
          amount: '',
          expenseDate: new Date().toISOString().slice(0, 10),
          dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
          paymentMethod: 'UPI',
          vendorName: '',
          referenceNumber: '',
          attachmentName: '',
          notes: '',
          status: 'Pending Approval',
        },
    mode: 'onBlur',
  });

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = form;

  const attachmentName = useWatch({ control, name: 'attachmentName' });

  const submit = handleSubmit(async (data) => {
    try {
      const saved = await onSubmit(data);
      toast.success(
        expense
          ? 'Expense updated'
          : data.status === 'Draft'
            ? `${saved.expenseId} saved as Draft`
            : `${saved.expenseId} submitted for approval`,
      );
      navigate(`/expenses/${saved.id}`);
    } catch (error) {
      toast.error(error.message || 'Could not save expense.');
    }
  });

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      <Card>
        <CardHeader className="border-b border-border bg-muted/30">
          <CardTitle className="text-base">Expense Details</CardTitle>
          <CardDescription>
            Submit clinic operational expenses for Admin approval and payment tracking.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 pt-6 sm:grid-cols-2 lg:grid-cols-3">
          <FormField label="Expense Title" htmlFor="title" error={errors.title} required className="sm:col-span-2">
            <Input placeholder="e.g. Monthly Electricity Bill" {...register('title')} />
          </FormField>
          <FormField label="Expense Category" htmlFor="category" error={errors.category} required>
            <Select {...register('category')}>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField label="Amount (₹)" htmlFor="amount" error={errors.amount} required>
            <Input type="number" min="1" step="0.01" placeholder="0.00" {...register('amount')} />
          </FormField>
          <FormField label="Expense Date" htmlFor="expenseDate" error={errors.expenseDate} required>
            <Input type="date" {...register('expenseDate')} />
          </FormField>
          <FormField label="Payment Due Date" htmlFor="dueDate" error={errors.dueDate} required>
            <Input type="date" {...register('dueDate')} />
          </FormField>

          <FormField label="Paid To / Vendor Name" htmlFor="vendorName" error={errors.vendorName} required>
            <Input placeholder="e.g. MedCare Distributors" {...register('vendorName')} />
          </FormField>
          <FormField label="Preferred Payment Method" htmlFor="paymentMethod" error={errors.paymentMethod} required>
            <Select {...register('paymentMethod')}>
              {EXPENSE_PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Reference / Bill Number" htmlFor="referenceNumber" error={errors.referenceNumber}>
            <Input placeholder="Optional vendor bill number" {...register('referenceNumber')} />
          </FormField>

          <FormField label="Submission Status" htmlFor="status" error={errors.status}>
            <Select {...register('status')}>
              <option value="Pending Approval">Submit for Approval</option>
              <option value="Draft">Save as Draft</option>
            </Select>
          </FormField>

          <div className="sm:col-span-2">
            <label htmlFor="demo-bill-file" className="mb-2 block text-sm font-medium text-foreground">
              Receipt / Bill Attachment (Demo preview)
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <input
                id="demo-bill-file"
                type="file"
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  setValue('attachmentName', file ? file.name : '');
                }}
                className="text-xs text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-mint file:px-3 file:py-2 file:text-xs file:font-semibold file:text-primary"
              />
              {attachmentName && (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-muted px-3 py-1.5 text-xs font-medium text-foreground">
                  <FileText className="h-3.5 w-3.5 text-primary" />
                  {attachmentName}
                </span>
              )}
            </div>
          </div>

          <FormField label="Description" htmlFor="description" error={errors.description} className="sm:col-span-2">
            <Textarea rows={2} placeholder="Detailed breakdown of this expense" {...register('description')} />
          </FormField>
          <FormField label="Notes" htmlFor="notes" error={errors.notes}>
            <Textarea rows={2} placeholder="Optional internal notes" {...register('notes')} />
          </FormField>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={() => navigate(expense ? `/expenses/${expense.id}` : '/expenses/list')}>
          Cancel
        </Button>
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {expense ? 'Save changes' : 'Save expense'}
        </Button>
      </div>
    </form>
  );
}

import { useState } from 'react';
import { ArrowLeft, FolderPlus, Power } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { usePermissions } from '@/modules/staff/hooks/usePermissions';
import { useExpenseStore } from '@/store/expenseStore';
import { cn } from '@/utils/cn';

export default function ExpenseCategoriesPage() {
  const categories = useExpenseStore((state) => state.categories);
  const addCategory = useExpenseStore((state) => state.addCategory);
  const toggleCategory = useExpenseStore((state) => state.toggleCategory);
  const { canCreate, canManage } = usePermissions();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleAdd = (event) => {
    event.preventDefault();
    try {
      const created = addCategory({ name, description });
      toast.success(`Category "${created.name}" added`);
      setName('');
      setDescription('');
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <section className="page-enter space-y-6">
      <div className="flex items-start gap-3">
        <Button asChild variant="outline" size="icon">
          <Link to="/expenses" aria-label="Back to expenses">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Expense Categories</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage default and custom clinic expense categories.
          </p>
        </div>
      </div>

      {(canCreate('expenses') || canManage('expenses')) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <FolderPlus className="h-4 w-4 text-primary" />
              Add Custom Category
            </CardTitle>
            <CardDescription>Create additional categories for clinic expense tracking.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAdd} className="grid gap-3 sm:grid-cols-[1fr_1.5fr_auto]">
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Category name (e.g. Lab Consumables)"
              />
              <Input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short description (optional)"
              />
              <Button type="submit">Add Category</Button>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <Card key={cat.id} variant="interactive">
            <CardContent className="flex items-start justify-between gap-3 p-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-foreground">{cat.name}</h3>
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-[10px] font-semibold',
                      cat.active ? 'bg-mint text-primary' : 'bg-muted text-muted-foreground',
                    )}
                  >
                    {cat.active ? 'Active' : 'Disabled'}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {cat.description || 'Clinic expense category'}
                </p>
              </div>
              {canManage('expenses') && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 shrink-0"
                  onClick={() => {
                    toggleCategory(cat.id);
                    toast.success(`Category "${cat.name}" updated`);
                  }}
                  title={cat.active ? 'Disable category' : 'Enable category'}
                >
                  <Power className="h-4 w-4" />
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

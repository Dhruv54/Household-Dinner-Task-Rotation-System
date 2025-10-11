import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import Card, { CardHeader, CardBody } from '@/components/UI/Card';
import Button from '@/components/UI/Button';
import Table, {
  TableHead,
  TableBody,
  TableRow,
  TableHeader,
  TableCell,
} from '@/components/UI/Table';
import { Plus, Clock, Users } from 'lucide-react';

export default function Recipes() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
      return;
    }

    if (status === 'authenticated') {
      fetchRecipes();
    }
  }, [status]);

  const fetchRecipes = async () => {
    try {
      const res = await fetch('/api/recipes?limit=50');
      if (res.ok) {
        const data = await res.json();
        setRecipes(data.recipes);
      }
    } catch (error) {
      console.error('Failed to fetch recipes:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || status === 'loading') {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Recipes</h1>
          <p className="mt-1 text-sm text-gray-500">
            Browse and manage household recipes
          </p>
        </div>
        {session?.user?.role === 'admin' && (
          <Button variant="primary">
            <Plus className="mr-2 h-4 w-4" />
            Add Recipe
          </Button>
        )}
      </div>

      {/* Recipes Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {recipes.map(recipe => (
          <Card key={recipe._id}>
            <CardBody>
              <h3 className="text-lg font-semibold text-gray-900">
                {recipe.name}
              </h3>
              <p className="mt-2 text-sm text-gray-600 line-clamp-2">
                {recipe.description}
              </p>
              <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
                <div className="flex items-center">
                  <Clock className="mr-1 h-4 w-4" />
                  {recipe.prepTime + recipe.cookTime} min
                </div>
                <div className="flex items-center">
                  <Users className="mr-1 h-4 w-4" />
                  {recipe.servings} servings
                </div>
              </div>
              <div className="mt-4">
                <span className="inline-flex items-center rounded-full bg-primary-100 px-3 py-1 text-xs font-medium text-primary-800">
                  {recipe.difficulty}
                </span>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      {recipes.length === 0 && (
        <Card>
          <CardBody>
            <div className="text-center py-12">
              <h3 className="text-lg font-medium text-gray-900">
                No recipes found
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Add your first recipe to get started
              </p>
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}


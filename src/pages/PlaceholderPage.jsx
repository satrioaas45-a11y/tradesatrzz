import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function PlaceholderPage({ title }) {
  return (
    <>
      <h1 className="mb-5 text-2xl font-semibold">{title}</h1>
      <Card>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">Halaman ini akan kita bangun pada langkah berikutnya.</p>
          {title !== 'Dashboard' && (
            <Button asChild>
              <Link to="/">Ke Dashboard</Link>
            </Button>
          )}
        </CardContent>
      </Card>
    </>
  );
}
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ChartCard({ title, action, className = '', height = 'h-72', children }) {
  return (
    <Card className={className}>
      <CardHeader className="flex-row items-center justify-between gap-3">
        <CardTitle>{title}</CardTitle>
        {action}
      </CardHeader>
      <CardContent className={height}>{children}</CardContent>
    </Card>
  );
}
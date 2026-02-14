import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
        <p className="text-gray-600 mt-1">Analytics and reporting (Coming soon)</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Reports Feature</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600">
            Advanced reporting features including date range filtering, employee activity reports,
            customer visit analytics, and CSV export will be available here.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

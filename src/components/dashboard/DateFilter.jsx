import { Button } from '@/components/ui/button';
import { dateFilters } from '@/utils/dateHelpers';

export default function DateFilter({ filter, onFilterChange, custom, onCustomChange }) {
  return (
    <div className="mb-5 space-y-3">
      <div className="flex flex-wrap gap-2">
        {dateFilters.map((item) => (
          <Button
            key={item.value}
            size="sm"
            variant={filter === item.value ? 'default' : 'outline'}
            onClick={() => onFilterChange(item.value)}
          >
            {item.label}
          </Button>
        ))}
      </div>
      {filter === 'custom' && (
        <div className="flex flex-wrap gap-3">
          {[['from', 'Dari'], ['to', 'Sampai']].map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 text-sm text-muted-foreground">
              {label}
              <input
                type="date"
                value={custom[key]}
                onChange={(event) => onCustomChange({ ...custom, [key]: event.target.value })}
                className="rounded-lg border bg-card px-3 py-2 text-foreground [color-scheme:dark]"
              />
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
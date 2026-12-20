import { useState } from 'react';
import { Button } from '@/components/ui/button';

export default function EntryChecklist({ items }) {
  const [checked, setChecked] = useState([]);

  const toggle = (item) =>
    setChecked(checked.includes(item) ? checked.filter((name) => name !== item) : [...checked, item]);

  const done = items.filter((item) => checked.includes(item)).length;
  const ready = items.length > 0 && done === items.length;

  if (items.length === 0) return <p className="text-sm text-muted-foreground">No checklist yet.</p>;

  return (
    <div className="space-y-2">
      {items.map((item) => (
        <label key={item} className="flex cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" checked={checked.includes(item)} onChange={() => toggle(item)} className="size-4 accent-[#38A3A5]" />
          <span className={checked.includes(item) ? 'text-muted-foreground line-through' : ''}>{item}</span>
        </label>
      ))}
      <div className="flex items-center justify-between pt-2">
        <span className={`text-xs ${ready ? 'text-profit' : 'text-muted-foreground'}`}>
          {done}/{items.length} completed{ready ? ' · ready to enter' : ''}
        </span>
        <Button variant="ghost" size="sm" onClick={() => setChecked([])}>Reset</Button>
      </div>
    </div>
  );
}
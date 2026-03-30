"use client";

import { useActionState, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { addEquivalent } from "@/lib/actions/food";

type FoodOption = { id: string; name: string; servingSize: string };

export function AddEquivalentForm({ foodId, existingIds }: { foodId: string; existingIds: string[] }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<FoodOption[]>([]);
  const [selected, setSelected] = useState<FoodOption | null>(null);

  async function search(q: string) {
    setQuery(q);
    setSelected(null);
    if (q.length < 2) { setResults([]); return; }
    const res = await fetch(`/api/foods/search?q=${encodeURIComponent(q)}&exclude=${foodId}`);
    const data = await res.json();
    setResults(data.filter((f: FoodOption) => !existingIds.includes(f.id)));
  }

  const [error, formAction, pending] = useActionState(
    async (_: string | null, formData: FormData) => {
      const toId = formData.get("toId") as string;
      if (!toId) return "Selecciona un alimento";
      try {
        await addEquivalent(foodId, toId);
        setSelected(null);
        setQuery("");
        setResults([]);
        return null;
      } catch (e) {
        return (e as Error).message;
      }
    },
    null
  );

  return (
    <form action={formAction} className="space-y-2">
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <Input
            placeholder="Buscar alimento..."
            value={selected ? selected.name : query}
            onChange={(e) => search(e.target.value)}
            onFocus={() => selected && setSelected(null)}
          />
          {results.length > 0 && !selected && (
            <div className="absolute z-10 top-full mt-1 w-full border rounded-lg bg-background shadow-md divide-y">
              {results.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className="w-full text-left px-3 py-2 text-sm hover:bg-muted"
                  onClick={() => { setSelected(f); setResults([]); }}
                >
                  <span className="font-medium">{f.name}</span>
                  <span className="text-muted-foreground ml-2">{f.servingSize}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <input type="hidden" name="toId" value={selected?.id ?? ""} />
        <Button type="submit" disabled={pending || !selected}>
          Agregar
        </Button>
      </div>
    </form>
  );
}

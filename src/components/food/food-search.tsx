"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Search, X, ArrowLeftRight, Star } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { FOOD_CATEGORY_LABELS } from "@/lib/constants";
import { FoodCategory } from "@prisma/client";
import { recordFoodView, toggleFavorite } from "@/lib/actions/engagement";

type FoodOption = {
  id: string;
  name: string;
  slug: string;
  servingSize: string;
  category?: FoodCategory | null;
  calories?: number | null;
  protein?: number | null;
  carbs?: number | null;
  fat?: number | null;
};

type Suggestion = FoodOption & { isFavorite: boolean };

type Props = {
  suggestions: Suggestion[];
  initialFavoriteIds: string[];
  isAuthenticated: boolean;
  initialFood?: FoodOption;
};

export function FoodSearch({ suggestions, initialFavoriteIds, isAuthenticated, initialFood }: Props) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<FoodOption[]>([]);
  const [selected, setSelected] = useState<FoodOption | null>(initialFood ?? null);
  const [equivalents, setEquivalents] = useState<FoodOption[]>([]);
  const [loadingEquivalents, setLoadingEquivalents] = useState(!!initialFood);
  const [searching, setSearching] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set(initialFavoriteIds));
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load equivalents for initialFood on mount
  useEffect(() => {
    if (!initialFood) return;
    fetch(`/api/foods/${initialFood.id}/equivalents`)
      .then((r) => r.json())
      .then((data) => { setEquivalents(data); setLoadingEquivalents(false); });
  }, [initialFood?.id]);

  useEffect(() => {
    if (query.length < 2) { setSearchResults([]); setDropdownOpen(false); return; }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      const res = await fetch(`/api/foods/search?q=${encodeURIComponent(query)}`);
      setSearchResults(await res.json());
      setDropdownOpen(true);
    }, 150);
  }, [query]);

  const selectFood = useCallback(async (food: FoodOption) => {
    setSelected(food);
    setQuery("");
    setSearchResults([]);
    setDropdownOpen(false);
    setSearching(false);
    setLoadingEquivalents(true);
    router.push(`/${food.slug}`, { scroll: false });
    await recordFoodView(food.id);
    const [detailRes, equivRes] = await Promise.all([
      fetch(`/api/foods/${food.id}`),
      fetch(`/api/foods/${food.id}/equivalents`),
    ]);
    const [detail, equivs] = await Promise.all([detailRes.json(), equivRes.json()]);
    setSelected(detail ?? food);
    setEquivalents(equivs);
    setLoadingEquivalents(false);
  }, [router]);

  async function handleToggleFavorite(e: React.MouseEvent, foodId: string) {
    e.stopPropagation();
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      next.has(foodId) ? next.delete(foodId) : next.add(foodId);
      return next;
    });
    await toggleFavorite(foodId);
  }

  function activateSearch() {
    setSearching(true);
    setTimeout(() => inputRef.current?.focus(), 50);
  }

  function deactivateSearch() {
    if (query) return;
    setSearching(false);
    setDropdownOpen(false);
  }

  function clear() {
    setSelected(null);
    setEquivalents([]);
    setQuery("");
    setSearching(false);
    router.push("/", { scroll: false });
  }

  const showSuggestions = !searching && !selected;

  const hasFavorites = suggestions.some((s) => s.isFavorite);
  const suggestionLabel = hasFavorites ? "Tus favoritos" : "Los más buscados";

  return (
    <div className="w-full max-w-xl mx-auto space-y-6">

      {/* Search bar */}
      <div className="relative">
        <div className="relative flex items-center">
          <Search className="absolute left-3 size-4 text-muted-foreground pointer-events-none" />
          <Input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={activateSearch}
            onBlur={() => setTimeout(deactivateSearch, 150)}
            placeholder="Busca un alimento..."
            className="pl-9 h-12 text-base"
            autoComplete="off"
          />
          {(searching || query) && (
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                setQuery(""); setSearchResults([]); setDropdownOpen(false); deactivateSearch();
              }}
              className="absolute right-3 text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        {dropdownOpen && searchResults.length > 0 && (
          <div className="absolute z-20 mt-1 w-full border rounded-lg bg-background shadow-lg divide-y overflow-hidden">
            {searchResults.map((food) => (
              <button key={food.id} type="button" onMouseDown={() => selectFood(food)}
                className="w-full text-left px-4 py-3 hover:bg-muted transition-colors">
                <p className="font-medium">{food.name}</p>
                <p className="text-sm text-muted-foreground">{food.servingSize}</p>
              </button>
            ))}
          </div>
        )}

        {dropdownOpen && searchResults.length === 0 && query.length >= 2 && (
          <div className="absolute z-20 mt-1 w-full border rounded-lg bg-background shadow-lg px-4 py-3">
            <p className="text-sm text-muted-foreground">No se encontraron alimentos.</p>
          </div>
        )}
      </div>

      {/* Suggestions */}
      {showSuggestions && suggestions.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm font-medium text-muted-foreground">{suggestionLabel}</p>
          <div className="divide-y border rounded-lg overflow-hidden">
            {suggestions.map((food) => (
              <div key={food.id}
                className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-muted/50 transition-colors">
                <button type="button" onClick={() => selectFood(food)} className="flex-1 text-left min-w-0">
                  <p className="font-medium truncate">{food.name}</p>
                  <p className="text-sm text-muted-foreground">{food.servingSize}</p>
                </button>
                <div className="flex items-center gap-2 shrink-0">
                  {food.category && (
                    <Badge variant="secondary">{FOOD_CATEGORY_LABELS[food.category]}</Badge>
                  )}
                  {isAuthenticated && (
                    <button type="button" onClick={(e) => handleToggleFavorite(e, food.id)}
                      className="text-muted-foreground hover:text-yellow-500 transition-colors">
                      <Star className={`size-4 ${favoriteIds.has(food.id) ? "fill-yellow-400 text-yellow-400" : ""}`} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Selected food + equivalents */}
      {selected && (
        <div className="space-y-6">
          <div className="flex items-start justify-between gap-4 p-4 border rounded-lg bg-muted/30">
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground">Alimento seleccionado</p>
              <p className="font-semibold text-lg">{selected.name}</p>
              <p className="text-sm text-muted-foreground">{selected.servingSize}</p>
              {selected.category && (
                <Badge variant="secondary">{FOOD_CATEGORY_LABELS[selected.category]}</Badge>
              )}
              {(selected.calories != null || selected.protein != null || selected.carbs != null || selected.fat != null) && (
                <div className="flex flex-wrap gap-3 pt-1">
                  {[
                    { label: "Cal", value: selected.calories },
                    { label: "Prot", value: selected.protein, unit: "g" },
                    { label: "Carbs", value: selected.carbs, unit: "g" },
                    { label: "Grasa", value: selected.fat, unit: "g" },
                  ].map(({ label, value, unit }) =>
                    value != null ? (
                      <div key={label} className="text-center">
                        <p className="text-sm font-semibold">{value}{unit}</p>
                        <p className="text-xs text-muted-foreground">{label}</p>
                      </div>
                    ) : null
                  )}
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0 mt-1">
              {isAuthenticated && (
                <button type="button" onClick={(e) => handleToggleFavorite(e, selected.id)}
                  className="text-muted-foreground hover:text-yellow-500 transition-colors">
                  <Star className={`size-4 ${favoriteIds.has(selected.id) ? "fill-yellow-400 text-yellow-400" : ""}`} />
                </button>
              )}
              <button type="button" onClick={clear} className="text-muted-foreground hover:text-foreground">
                <X className="size-4" />
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <ArrowLeftRight className="size-4 text-muted-foreground" />
              <h2 className="font-semibold">
                {loadingEquivalents ? "Buscando equivalencias..." : `${equivalents.length} equivalencia${equivalents.length !== 1 ? "s" : ""}`}
              </h2>
            </div>

            {loadingEquivalents && (
              <div className="space-y-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-16 rounded-lg bg-muted animate-pulse" />
                ))}
              </div>
            )}

            {!loadingEquivalents && equivalents.length === 0 && (
              <p className="text-sm text-muted-foreground py-4 text-center">
                Este alimento aún no tiene equivalencias registradas.
              </p>
            )}

            {!loadingEquivalents && equivalents.length > 0 && (
              <div className="divide-y border rounded-lg overflow-hidden">
                {equivalents.map((eq) => (
                  <button key={eq.id} type="button" onClick={() => selectFood(eq)}
                    className="w-full text-left px-4 py-3 hover:bg-muted/50 transition-colors flex items-center justify-between gap-4">
                    <div className="min-w-0 space-y-1">
                      <p className="font-medium truncate">{eq.name}</p>
                      <p className="text-sm text-muted-foreground">{eq.servingSize}</p>
                      {(eq.calories != null || eq.protein != null || eq.carbs != null || eq.fat != null) && (
                        <div className="flex flex-wrap gap-3">
                          {[
                            { label: "Cal", value: eq.calories },
                            { label: "Prot", value: eq.protein, unit: "g" },
                            { label: "Carbs", value: eq.carbs, unit: "g" },
                            { label: "Grasa", value: eq.fat, unit: "g" },
                          ].map(({ label, value, unit }) =>
                            value != null ? (
                              <div key={label} className="text-center">
                                <p className="text-xs font-semibold">{value}{unit}</p>
                                <p className="text-xs text-muted-foreground">{label}</p>
                              </div>
                            ) : null
                          )}
                        </div>
                      )}
                    </div>
                    {eq.category && (
                      <Badge variant="secondary" className="shrink-0">
                        {FOOD_CATEGORY_LABELS[eq.category]}
                      </Badge>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useTransition } from "react";
import { deleteMeal } from "@/app/actions";
import { Trash2 } from "lucide-react";

export default function DeleteMealButton({ id }: { id: number }) {
  const [isPending, startTransition] = useTransition();
  return (
    <button
      onClick={() => startTransition(() => deleteMeal(id))}
      disabled={isPending}
      title="Delete Meal"
      className="neo-btn neo-btn-primary w-9 h-9 p-0 text-xs disabled:opacity-40"
    >
      <Trash2 className="w-4 h-4" />
    </button>
  );
}

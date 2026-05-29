"use client";

import { useTransition } from "react";
import { deleteRoutine } from "@/app/actions";
import { Trash2 } from "lucide-react";

export default function DeleteRoutineButton({ id }: { id: number }) {
  const [isPending, startTransition] = useTransition();
  return (
    <button onClick={() => startTransition(() => deleteRoutine(id))} disabled={isPending} title="Delete Routine"
      className="neo-btn neo-btn-primary w-9 h-9 p-0 disabled:opacity-40">
      <Trash2 className="w-4 h-4" />
    </button>
  );
}

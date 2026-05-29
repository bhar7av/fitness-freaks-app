"use client";

import { useTransition } from "react";
import { deleteWeightLog } from "@/app/actions";
import { Trash2 } from "lucide-react";

export default function DeleteWeightButton({ id }: { id: number }) {
  const [isPending, startTransition] = useTransition();
  return (
    <button
      onClick={() => startTransition(() => deleteWeightLog(id))}
      disabled={isPending}
      title="Delete Entry"
      className="neo-btn neo-btn-primary w-9 h-9 p-0 text-xs disabled:opacity-40"
    >
      <Trash2 className="w-4 h-4" />
    </button>
  );
}

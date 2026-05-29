"use client";

import { useState, useTransition } from "react";
import { likeCommunityPost } from "@/app/actions";
import { Heart } from "lucide-react";

export default function LikePostButton({ id, initialLikes }: { id: number; initialLikes: number }) {
  const [isPending, startTransition] = useTransition();
  const [likes, setLikes] = useState(initialLikes);
  const [liked, setLiked] = useState(false);

  const handleLike = () => {
    if (liked) return;
    setLikes(l => l + 1);
    setLiked(true);
    startTransition(() => likeCommunityPost(id));
  };

  return (
    <button
      onClick={handleLike}
      disabled={isPending || liked}
      className={`neo-btn px-3 py-2 text-xs gap-1.5 ${liked ? "neo-btn-primary" : "neo-btn-white"} disabled:opacity-80`}
    >
      <Heart className={`w-3.5 h-3.5 ${liked ? "fill-black stroke-black" : "stroke-current"}`} />
      <span className="font-black">{likes}</span>
      <span className="font-bold">{liked ? "Cheered!" : "Cheer"}</span>
    </button>
  );
}

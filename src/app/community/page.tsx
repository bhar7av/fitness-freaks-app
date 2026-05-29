import { getCommunityPosts } from "@/app/actions";
import AddCommunityPostForm from "@/components/AddCommunityPostForm";
import LikePostButton from "@/components/LikePostButton";
import { Clock, Flame, Zap } from "lucide-react";

const catBg: Record<string, string> = {
  Cardio: "bg-[#FF6B6B]", Strength: "bg-[#FFD93D]",
  Flexibility: "bg-[#C4B5FD]", Sports: "bg-black", Other: "bg-white",
};
const catTextColor: Record<string, string> = { Sports: "text-white", Other: "text-black" };

export default async function CommunityPage() {
  const posts = await getCommunityPosts();

  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto space-y-6 bg-grid min-h-screen">
      <div className="neo-card p-5 md:p-7">
        <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight">Community</h1>
        <p className="text-xs font-bold uppercase tracking-widest text-black/50 mt-1">Share wins · Get inspired · Cheer each other on</p>
      </div>

      <AddCommunityPostForm />

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[10px] font-black uppercase tracking-widest text-black/50">Recent Activity</h2>
          <div className="flex items-center gap-1.5 neo-badge bg-[#FF6B6B] text-[9px] py-1">
            <Zap className="w-3 h-3 fill-black stroke-black" /> Live Feed
          </div>
        </div>

        {posts.length === 0 ? (
          <div className="neo-card p-12 text-center">
            <div className="text-5xl mb-4">🔥</div>
            <h3 className="font-black text-xl uppercase">No Posts Yet</h3>
            <p className="text-xs font-bold text-black/40 uppercase mt-1">Be the first to share your workout!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <div key={post.id} className="neo-card p-5 space-y-4">
                {/* User Header */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 border-4 border-black bg-[#FFD93D] flex items-center justify-center text-2xl flex-shrink-0"
                      style={{ boxShadow: "3px 3px 0px 0px #000" }}>
                      {post.userAvatar || "👤"}
                    </div>
                    <div>
                      <h4 className="font-black text-sm uppercase tracking-tight">{post.userName}</h4>
                      <span className="text-[10px] font-bold text-black/40 uppercase">
                        {new Date(post.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </span>
                    </div>
                  </div>
                  <span className={`neo-badge text-[9px] py-1 ${catBg[post.workoutCategory] || "bg-white"} ${catTextColor[post.workoutCategory] || "text-black"}`}>
                    {post.workoutCategory}
                  </span>
                </div>

                {/* Content */}
                <p className="font-bold text-sm leading-relaxed border-l-4 border-black pl-3">{post.content}</p>

                {/* Footer */}
                <div className="flex items-center justify-between pt-2 border-t-4 border-black">
                  <div className="flex items-center gap-3 text-xs font-bold text-black/50 flex-wrap">
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{post.durationMinutes} min</span>
                    {post.durationMinutes >= 45 && (
                      <span className="neo-badge bg-[#FF6B6B] text-[9px] py-0.5 flex items-center gap-1 animate-bounce">
                        <Flame className="w-3 h-3 fill-black stroke-black" /> High Effort
                      </span>
                    )}
                  </div>
                  <LikePostButton id={post.id} initialLikes={post.likesCount} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

import { getProfile } from "@/app/actions";
import SettingsForm from "@/components/SettingsForm";

export default async function SettingsPage() {
  const profile = await getProfile();
  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-6 bg-grid min-h-screen">
      <div className="neo-card p-5 md:p-7">
        <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight">Settings</h1>
        <p className="text-xs font-bold uppercase tracking-widest text-black/50 mt-1">Profile · Metrics · Daily goals</p>
      </div>
      <SettingsForm profile={profile} />
    </div>
  );
}

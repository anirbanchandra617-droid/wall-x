import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/require-auth";

export default async function ControlPage() {
  const username = await requireAuth();

  if (!username) {
    redirect("/");
  }

  return (
    <main className="min-h-screen bg-black">
      <iframe
        src="/robot"
        title="WALL-E Robot Control"
        className="w-full h-screen border-0"
      />
    </main>
  );
}
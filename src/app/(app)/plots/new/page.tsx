import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/current-user";
import { PlotForm } from "@/components/PlotForm";

export const dynamic = "force-dynamic";

export default async function NewPlotPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/");

  return (
    <div className="space-y-5">
      <div>
        <Link
          href="/plots"
          className="text-sm text-brand-700 hover:underline"
        >
          ← Yer uchastkalari
        </Link>
        <h1 className="mt-1 text-xl font-semibold text-slate-800">
          Yangi yer uchastkasi
        </h1>
      </div>
      <PlotForm mode="create" />
    </div>
  );
}

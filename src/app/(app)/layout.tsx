import { getCurrentUser } from "@/lib/current-user";
import { Nav } from "@/components/Nav";

export const dynamic = "force-dynamic";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Login majburiy emas — statistika ommaga ochiq. Himoyani har bir
  // sahifa/route o'zi (yoki middleware) amalga oshiradi.
  const user = await getCurrentUser();

  return (
    <div className="min-h-screen">
      <Nav user={user} />
      <main className="mx-auto max-w-[1600px] px-4 py-6">{children}</main>
    </div>
  );
}

import { redirect } from "next/navigation";
import { getUserFromRequest } from "@/lib/auth";
import DashboardClient from "@/components/DashboardClient";

export default async function DashboardPage() {
  const user = await getUserFromRequest();

  if (!user) {
    redirect("/login");
  }

  return <DashboardClient user={user} />;
}

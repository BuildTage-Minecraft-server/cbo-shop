import { redirect } from "next/navigation";
import { getSession } from "@/entities/session";
import { routes } from "@/shared/config";
import { loadAccount, loadPartner, loadStats } from "../api/load";
import { ProfileView } from "./ProfileView";

export async function ProfilePage() {
  const session = await getSession();
  if (!session) {
    redirect(`${routes.login}?next=${encodeURIComponent(routes.profile)}`);
  }

  const [account, stats, partner] = await Promise.all([
    loadAccount(session.uuid),
    loadStats(session.uuid),
    loadPartner(session.uuid),
  ]);

  return <ProfileView name={session.name} uuid={session.uuid} account={account} stats={stats} partner={partner} />;
}

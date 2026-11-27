import { getSession } from "@/lib/auth";
import { PosScreen } from "@/components/pos-screen";

export const metadata = {
  title: "Kasir",
};

export const instant = false;

export default async function KasirPage() {
  const session = await getSession();

  return <PosScreen cashier={session?.username ?? "kasir"} />;
}

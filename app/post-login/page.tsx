import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function PostLoginPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/auth/login");
  }

  redirect(session.user.role === "BRAND" ? "/brand" : "/creator");
}

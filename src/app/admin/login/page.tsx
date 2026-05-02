import { redirect } from "next/navigation";
import { isAuthed } from "@/lib/admin-auth";
import LoginForm from "./LoginForm";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  if (await isAuthed()) {
    redirect("/admin");
  }
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
        <h1 className="text-xl font-bold text-gray-900">Admin login</h1>
        <p className="mt-1 text-sm text-gray-500">Enter the admin password to view the dashboard.</p>
        <LoginForm />
      </div>
    </div>
  );
}

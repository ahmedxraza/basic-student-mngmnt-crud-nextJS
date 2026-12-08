"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import StudentForm from "@/components/StudentForm";
import { supabase } from "@/lib/supabase";
import type { StudentFormValues } from "@/types/student";

export default function AddStudentPage() {
  const router = useRouter();

  async function handleAdd(values: StudentFormValues): Promise<string | null> {
    const { error } = await supabase.from("students").insert([values]);

    if (error) {
      if (error.code === "23505") {
        return `Roll number ${values.roll_no} already exists. Please use a different roll number.`;
      }
      return error.message;
    }

    router.push("/");
    router.refresh();
    return null;
  }

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-10 text-zinc-900 sm:px-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
              Add Student
            </h1>
            <p className="mt-1 text-sm text-zinc-600">
              Enter the student details below. Roll numbers must be unique.
            </p>
          </div>

          <Link
            href="/"
            className="text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            ← Back to Dashboard
          </Link>
        </div>

        <StudentForm mode="add" onSubmit={handleAdd} />
      </div>
    </main>
  );
}


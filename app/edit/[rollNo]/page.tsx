"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import StudentForm from "@/components/StudentForm";
import { supabase } from "@/lib/supabase";
import type { Student, StudentFormValues } from "@/types/student";

function EditStudentContent() {
  const params = useParams<{ rollNo: string }>();
  const router = useRouter();
  const rollNo = Number(params.rollNo);

  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadStudent() {
      if (!Number.isInteger(rollNo) || rollNo < 1) {
        if (!cancelled) {
          setLoadError("Invalid roll number.");
          setLoading(false);
        }
        return;
      }

      const { data, error } = await supabase
        .from("students")
        .select("*")
        .eq("roll_no", rollNo)
        .single();

      if (cancelled) return;

      if (error) {
        setLoadError(error.message);
      } else {
        setStudent(data as Student);
      }

      setLoading(false);
    }

    loadStudent();

    return () => {
      cancelled = true;
    };
  }, [rollNo]);

  async function handleUpdate(values: StudentFormValues): Promise<string | null> {
    const { error } = await supabase
      .from("students")
      .update({
        student_name: values.student_name,
        mobile_number: values.mobile_number,
        email: values.email,
        student_class: values.student_class,
        city: values.city,
      })
      .eq("roll_no", rollNo);

    if (error) {
      return error.message;
    }

    router.push("/");
    router.refresh();
    return null;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            Update Student
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Editing record for Roll No {Number.isInteger(rollNo) ? rollNo : "—"}
          </p>
        </div>

        <Link
          href="/"
          className="text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          ← Back to Dashboard
        </Link>
      </div>

      {loading ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-500">
          Loading student details...
        </div>
      ) : loadError || !student ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {loadError ?? "Student not found."}
        </div>
      ) : (
        <StudentForm
          mode="edit"
          initialValues={{
            roll_no: student.roll_no,
            student_name: student.student_name,
            mobile_number: student.mobile_number,
            email: student.email,
            student_class: student.student_class,
            city: student.city,
          }}
          onSubmit={handleUpdate}
        />
      )}
    </div>
  );
}

export default function EditStudentPage() {
  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-10 text-zinc-900 sm:px-8">
      <Suspense
        fallback={
          <div className="mx-auto max-w-3xl rounded-xl border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-500">
            Loading student details...
          </div>
        }
      >
        <EditStudentContent />
      </Suspense>
    </main>
  );
}

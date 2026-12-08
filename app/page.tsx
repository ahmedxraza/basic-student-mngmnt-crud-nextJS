"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import type { Student } from "@/types/student";

export default function DashboardPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingRollNo, setDeletingRollNo] = useState<number | null>(null);
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);

  useEffect(() => {
    let cancelled = false;

    supabase
      .from("students")
      .select("*")
      .order("roll_no", { ascending: true })
      .then(({ data, error: fetchError }) => {
        if (cancelled) return;
        if (fetchError) {
          setError(fetchError.message);
          setStudents([]);
        } else {
          setStudents((data as Student[]) ?? []);
        }
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function confirmDelete() {
    if (!studentToDelete) return;

    const rollNo = studentToDelete.roll_no;
    setDeletingRollNo(rollNo);
    setError(null);

    const { error: deleteError } = await supabase
      .from("students")
      .delete()
      .eq("roll_no", rollNo);

    if (deleteError) {
      setError(deleteError.message);
    } else {
      // Remove only the deleted student; remaining roll numbers stay as-is
      setStudents((prev) => prev.filter((s) => s.roll_no !== rollNo));
    }

    setDeletingRollNo(null);
    setStudentToDelete(null);
  }

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-10 text-zinc-900 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
              Student Management Dashboard
            </h1>
            <p className="mt-1 text-sm text-zinc-600">
              Total students: {students.length}
            </p>
          </div>

          <Link
            href="/add"
            className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
          >
            + Add Student
          </Link>
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <p className="font-medium">Could not load students</p>
            <p className="mt-0.5">{error}</p>
          </div>
        )}

        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
          {loading ? (
            <div className="p-8 text-center text-sm text-zinc-500">
              Loading students...
            </div>
          ) : students.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm text-zinc-600">
                No students found yet. Click{" "}
                <span className="font-medium text-zinc-900">Add Student</span>{" "}
                above to add your first record.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-zinc-200 text-left text-sm">
                <thead className="bg-zinc-100 text-xs font-semibold uppercase tracking-wider text-zinc-600">
                  <tr>
                    <th className="px-4 py-3">Roll No</th>
                    <th className="px-4 py-3">Student Name</th>
                    <th className="px-4 py-3">Mobile Number</th>
                    <th className="px-4 py-3">Email Address</th>
                    <th className="px-4 py-3">Class</th>
                    <th className="px-4 py-3">City</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 bg-white">
                  {students.map((student) => (
                    <tr
                      key={student.roll_no}
                      className="transition-colors hover:bg-zinc-50"
                    >
                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-zinc-900">
                        {student.roll_no}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-zinc-800">
                        {student.student_name}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-zinc-600">
                        {student.mobile_number}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-zinc-600">
                        {student.email}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-zinc-600">
                        {student.student_class}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-zinc-600">
                        {student.city}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            href={`/edit/${student.roll_no}`}
                            className="rounded-md border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            disabled={deletingRollNo === student.roll_no}
                            onClick={() => setStudentToDelete(student)}
                            className="cursor-pointer rounded-md border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 transition-all duration-150 hover:border-red-600 hover:bg-red-600 hover:text-white hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {deletingRollNo === student.roll_no
                              ? "Deleting..."
                              : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {studentToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
        >
          <div className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-xl">
            <h2
              id="delete-modal-title"
              className="text-lg font-semibold text-zinc-900"
            >
              Delete student {studentToDelete.roll_no} record?
            </h2>
            <p className="mt-2 text-sm text-zinc-600">
              Are you sure you want to delete{" "}
              <span className="font-medium text-zinc-900">
                {studentToDelete.student_name}
              </span>
              ? You can&apos;t undo this action.
            </p>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={deletingRollNo !== null}
                onClick={() => setStudentToDelete(null)}
                className="cursor-pointer rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-50"
              >
                No, don&apos;t delete
              </button>
              <button
                type="button"
                disabled={deletingRollNo !== null}
                onClick={confirmDelete}
                className="cursor-pointer rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-50"
              >
                {deletingRollNo !== null ? "Deleting..." : "Yes, delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

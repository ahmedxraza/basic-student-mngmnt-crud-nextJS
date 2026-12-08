"use client";

import { useState } from "react";
import Link from "next/link";
import type { StudentFormValues } from "@/types/student";

interface StudentFormProps {
  mode: "add" | "edit";
  initialValues?: StudentFormValues;
  onSubmit: (values: StudentFormValues) => Promise<string | null>;
}

const DEFAULT_CLASS = "MCA Sem 4";

export default function StudentForm({
  mode,
  initialValues,
  onSubmit,
}: StudentFormProps) {
  const [rollNo, setRollNo] = useState(
    initialValues ? String(initialValues.roll_no) : ""
  );
  const [studentName, setStudentName] = useState(
    initialValues?.student_name ?? ""
  );
  const [mobileNumber, setMobileNumber] = useState(
    initialValues?.mobile_number ?? ""
  );
  const [email, setEmail] = useState(initialValues?.email ?? "");
  const studentClass = initialValues?.student_class || DEFAULT_CLASS;
  const [city, setCity] = useState(initialValues?.city ?? "");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsedRollNo = Number(rollNo);
    if (!Number.isInteger(parsedRollNo) || parsedRollNo < 1) {
      setError("Roll number must be a whole number of 1 or greater.");
      return;
    }

    if (!studentName.trim() || !mobileNumber.trim() || !email.trim() || !city.trim()) {
      setError("Please fill in all fields.");
      return;
    }

    if (!/^\d{10}$/.test(mobileNumber.trim())) {
      setError("Mobile number must be exactly 10 digits.");
      return;
    }

    setSubmitting(true);
    const submitError = await onSubmit({
      roll_no: parsedRollNo,
      student_name: studentName.trim(),
      mobile_number: mobileNumber.trim(),
      email: email.trim(),
      student_class: studentClass,
      city: city.trim(),
    });
    setSubmitting(false);

    if (submitError) {
      setError(submitError);
      return;
    }

    if (mode === "add") {
      setRollNo("");
      setStudentName("");
      setMobileNumber("");
      setEmail("");
      setCity("");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      autoComplete="off"
      className="space-y-5 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm"
    >
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="roll_no"
            className="mb-1.5 block text-sm font-medium text-zinc-700"
          >
            Roll No (Primary Key)
          </label>
          <input
            id="roll_no"
            type="number"
            min={1}
            step={1}
            required
            disabled={mode === "edit"}
            value={rollNo}
            onChange={(e) => setRollNo(e.target.value)}
            placeholder="e.g. 1"
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none disabled:cursor-not-allowed disabled:bg-zinc-100 disabled:text-zinc-500"
          />
          {mode === "edit" && (
            <p className="mt-1 text-xs text-zinc-500">
              Roll number cannot be changed after creation.
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="student_name"
            className="mb-1.5 block text-sm font-medium text-zinc-700"
          >
            Student Name
          </label>
          <input
            id="student_name"
            type="text"
            required
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="e.g. Aarav Sharma"
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="mobile_number"
            className="mb-1.5 block text-sm font-medium text-zinc-700"
          >
            Mobile Number
          </label>
          <input
            id="mobile_number"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            required
            value={mobileNumber}
            onChange={(e) =>
              setMobileNumber(e.target.value.replace(/\D/g, "").slice(0, 10))
            }
            placeholder="e.g. 9876543210"
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none"
          />
          <p className="mt-1 text-xs text-zinc-500">Must be 10 digits.</p>
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-sm font-medium text-zinc-700"
          >
            Email Address
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="e.g. aarav@example.com"
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="student_class"
            className="mb-1.5 block text-sm font-medium text-zinc-700"
          >
            Class
          </label>
          <input
            id="student_class"
            type="text"
            readOnly
            disabled
            value={studentClass}
            className="w-full cursor-not-allowed rounded-lg border border-zinc-300 bg-zinc-100 px-3 py-2 text-sm text-zinc-500"
          />
          <p className="mt-1 text-xs text-zinc-500">
            Default class (cannot be changed).
          </p>
        </div>

        <div>
          <label
            htmlFor="city"
            className="mb-1.5 block text-sm font-medium text-zinc-700"
          >
            City
          </label>
          <input
            id="city"
            type="text"
            required
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="e.g. Pune"
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-zinc-100 pt-4">
        <Link
          href="/"
          className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {submitting
            ? mode === "add"
              ? "Adding..."
              : "Saving..."
            : mode === "add"
              ? "Add Student"
              : "Save Changes"}
        </button>
      </div>
    </form>
  );
}


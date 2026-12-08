export interface Student {
  roll_no: number;
  student_name: string;
  mobile_number: string;
  email: string;
  student_class: string;
  city: string;
  created_at?: string;
}

export type StudentFormValues = Omit<Student, "created_at">;


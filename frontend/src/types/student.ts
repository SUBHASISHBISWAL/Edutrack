export interface Student {
  id: number;
  student_id: string;
  name: string;
  email: string;
  course: string;
  department: string;
  age: number;
  is_active: boolean;
  is_first_login: boolean;
}

export interface StudentCreate {
  student_id: string;
  name: string;
  email: string;
  course: string;
  department: string;
  age: number;
  password?: string;
}

export interface StudentUpdate {
  student_id?: string;
  name?: string;
  email?: string;
  course?: string;
  department?: string;
  age?: number;
  password?: string;
}

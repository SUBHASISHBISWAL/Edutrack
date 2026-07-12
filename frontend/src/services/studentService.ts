import api from "./api";
import type { Student, StudentCreate, StudentUpdate } from "../types/student";

export const studentService = {
  async getAllStudents(search?: string): Promise<Student[]> {
    const params = search ? { search } : {};
    const response = await api.get<Student[]>("/students", { params });
    return response.data;
  },

  async getStudentById(id: number): Promise<Student> {
    const response = await api.get<Student>(`/students/${id}`);
    return response.data;
  },

  async createStudent(student: StudentCreate): Promise<Student> {
    const response = await api.post<Student>("/students", student);
    return response.data;
  },

  async updateStudent(id: number, student: StudentCreate): Promise<Student> {
    const response = await api.put<Student>(`/students/${id}`, student);
    return response.data;
  },

  async patchStudent(id: number, student: StudentUpdate): Promise<Student> {
    const response = await api.patch<Student>(`/students/${id}`, student);
    return response.data;
  },

  async deleteStudent(id: number): Promise<void> {
    await api.delete(`/students/${id}`);
  },
};
export default studentService;

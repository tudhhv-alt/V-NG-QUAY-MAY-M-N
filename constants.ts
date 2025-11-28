
import { Student, Question } from './types';

export const initialStudents: Student[] = [
  { id: 1, name: 'Tư' },
  { id: 2, name: 'Nga' },
  { id: 3, name: 'Trang' },
  { id: 4, name: 'Bình' },
  { id: 5, name: 'Tuấn' },
  { id: 6, name: 'Pằng' },
  { id: 7, name: 'Ly' },
  { id: 8, name: 'Hoa' },
  { id: 9, name: 'Linh' },
  { id: 10, name: 'Thương' },
  { id: 11, name: 'Cúc' },
  { id: 12, name: 'Kiệt' },
  { id: 13, name: 'Dung' },
  { id: 14, name: 'Tùng' },
  { id: 15, name: 'Khôi' },
  { id: 16, name: 'Xuân' },
  { id: 17, name: 'Trình' },
  { id: 18, name: 'Tiến' },
  { id: 19, name: 'Úc' },
  { id: 20, name: 'Huyền' },
  { id: 21, name: 'Ngân' },
];

export const initialQuestions: Question[] = [
  {
    id: 1,
    text: 'Đâu là một ngôn ngữ lập trình?',
    options: ['HTML', 'Photoshop', 'Python', 'Windows'],
    correctAnswerIndex: 2
  },
  {
    id: 2,
    text: 'CPU là viết tắt của từ gì?',
    options: ['Central Processing Unit', 'Computer Personal Unit', 'Central Power Unit', 'Control Processing Unit'],
    correctAnswerIndex: 0
  },
  {
    id: 3,
    text: 'Để biểu diễn một thuật toán, ta có thể dùng cách nào?',
    options: ['Sơ đồ khối', 'Liệt kê các bước', 'Mã giả', 'Tất cả các đáp án trên'],
    correctAnswerIndex: 3
  },
  {
    id: 4,
    text: 'RAM là loại bộ nhớ gì?',
    options: ['Bộ nhớ chỉ đọc', 'Bộ nhớ truy cập ngẫu nhiên', 'Bộ nhớ ngoài', 'Bộ nhớ flash'],
    correctAnswerIndex: 1
  },
];

export const wheelColors: string[] = [
  '#2ecc71', // emerald
  '#3498db', // peter river
  '#e67e22', // carrot
  '#f1c40f', // sun flower
  '#9b59b6', // amethyst
  '#e74c3c', // alizarin
  '#1abc9c', // turquoise
  '#34495e', // wet asphalt
];
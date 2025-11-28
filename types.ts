
export interface Student {
  id: number;
  name: string;
}

export interface Question {
  id: number;
  text: string;
  options: string[];
  correctAnswerIndex: number;
}

export interface Score {
  studentId: number;
  name: string;
  score: number;
}

export enum OperationMode {
  CALL_STUDENT = 'CALL_STUDENT',
  ANSWER_QUESTION = 'ANSWER_QUESTION',
}
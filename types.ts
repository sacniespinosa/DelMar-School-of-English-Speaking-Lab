
export enum AppView {
  HOME = 'home',
  SPEAKING_LAB = 'speaking_lab',
  PRACTICE_ZONE = 'practice_zone',
  VISUAL_DESCRIBER = 'visual_describer'
}

export interface PracticeCategory {
  id: string;
  title: string;
  description: string;
  icon: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface Message {
  role: 'user' | 'model';
  text: string;
}

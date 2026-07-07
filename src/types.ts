export interface NewsBrief {
  id: string;
  urlOrContent: string;
  language: 'English' | 'Telugu';
  title: string;
  summaryBox: string;
  bulletPoints: string[];
  createdAt: string;
  readingTime: string;
}

export interface UserSession {
  token: string;
  user: {
    name: string;
    email: string;
  };
}

export interface AuthError {
  success: boolean;
  error: string;
}

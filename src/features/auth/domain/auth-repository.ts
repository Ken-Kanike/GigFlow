export interface AuthUser {
  id: string;
  email: string;
}

export interface AuthRepository {
  /** Reports the current user now and after every change. Returns a function that stops. */
  observe(onChange: (user: AuthUser | null) => void): () => void;
  signUp(email: string, password: string): Promise<void>;
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
}

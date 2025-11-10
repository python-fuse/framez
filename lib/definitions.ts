export interface User {
  id: string;
  email: string;
  avatar_url?: string;
  created_at: string;
}

export interface Post {
  id: string;
  content: string;
  user_id: string;
  image_url?: string;
  created_at: string;
}

export interface Profile {
  id: string;
  created_at: string;
  avatar: string | null;
  username?: string;
  email?: string;
}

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
  profiles?: Profile;
  likes?: Like[];
  comments?: Comment[];
  _count?: {
    likes: number;
    comments: number;
  };
}

export interface Profile {
  id: string;
  created_at: string;
  avatar: string | null;
  username?: string;
  email?: string;
}

export interface Like {
  id: string;
  post_id: string;
  user_id: string;
  created_at: string;
}

export interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  profiles?: Profile;
}

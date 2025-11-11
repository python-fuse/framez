# Framez 📸

A modern, feature-rich social media mobile application built with React Native and Expo. Share your moments, connect with friends, and express yourself through photos and posts.

![Framez](https://img.shields.io/badge/Version-1.0.0-blue)
![Expo](https://img.shields.io/badge/Expo-~54.0.0-black)
![React Native](https://img.shields.io/badge/React%20Native-Latest-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)

## ✨ Features

### 🔐 Authentication

- **Email & Password Authentication** with Supabase Auth
- **Email Verification** with deep linking support
- **Secure Session Management** with automatic token refresh
- **Protected Routes** - Automatic redirection for unauthenticated users

### 📱 Social Feed

- **Infinite Feed** - Browse posts from all users
- **Pull-to-Refresh** - Seamlessly refresh your feed
- **Like System** - Double-tap to like posts
- **Comments** - Engage with posts through comments
- **Real-time Updates** - See likes and comments update instantly
- **Image Support** - Share moments with photos
- **Elegant Empty States** - Friendly UI when no content exists

### 👤 User Profile

- **Personal Profile Page** - View your posts and stats
- **Post Count & Join Date** - Track your activity
- **User Posts Grid** - See all your shared moments
- **Profile Avatar** - Auto-generated from username
- **Logout Functionality** - Secure sign out

### 🎨 UI/UX

- **Modern Design System** - Clean, professional interface
- **Dark Mode Support** - Automatic theme switching
- **Smooth Animations** - Polished micro-interactions
- **Bottom Sheet** - Create posts with intuitive bottom sheet
- **Floating Action Button** - Quick access to create posts
- **Responsive Layout** - Optimized for all screen sizes
- **Custom Color Palette** - Indigo/Purple gradient theme

### 📸 Post Creation

- **Rich Text Posts** - Share your thoughts (up to 500 characters)
- **Image Upload** - Add photos from your gallery
- **Image Preview** - Review before posting
- **Real-time Validation** - Immediate feedback on inputs

## 🛠️ Tech Stack

### Frontend

- **[Expo](https://expo.dev/)** - Development platform & build tooling
- **[React Native](https://reactnative.dev/)** - Cross-platform mobile framework
- **[TypeScript](https://www.typescriptlang.org/)** - Type-safe JavaScript
- **[Expo Router](https://docs.expo.dev/router/introduction/)** - File-based routing

### Backend & Services

- **[Supabase](https://supabase.com/)** - Backend as a Service
  - Authentication & User Management
  - PostgreSQL Database
  - Storage for images
  - Row Level Security (RLS)
  - Real-time subscriptions

### UI Libraries

- **[@react-navigation/native](https://reactnavigation.org/)** - Navigation & theming
- **[@gorhom/bottom-sheet](https://gorhom.github.io/react-native-bottom-sheet/)** - Modal bottom sheets
- **[react-native-gesture-handler](https://docs.swmansion.com/react-native-gesture-handler/)** - Gesture handling
- **[react-native-reanimated](https://docs.swmansion.com/react-native-reanimated/)** - Animations
- **[expo-image-picker](https://docs.expo.dev/versions/latest/sdk/imagepicker/)** - Image selection
- **[@expo/vector-icons](https://icons.expo.fyi/)** - Icon library (Ionicons)

### Development Tools

- **pnpm** - Fast, disk space efficient package manager
- **ESLint** - Code linting
- **Prettier** - Code formatting

## 🗄️ Database Schema

### Tables

#### `profiles`

```sql
- id (UUID, Primary Key) - References auth.users
- username (TEXT)
- email (TEXT)
- avatar (TEXT, nullable)
- created_at (TIMESTAMP)
```

#### `posts`

```sql
- id (UUID, Primary Key)
- user_id (UUID) - Foreign Key to profiles(id)
- content (TEXT)
- image_url (TEXT, nullable)
- created_at (TIMESTAMP)
```

#### `likes`

```sql
- id (UUID, Primary Key)
- post_id (UUID) - Foreign Key to posts(id)
- user_id (UUID) - Foreign Key to profiles(id)
- created_at (TIMESTAMP)
- UNIQUE(post_id, user_id)
```

#### `comments`

```sql
- id (UUID, Primary Key)
- post_id (UUID) - Foreign Key to posts(id)
- user_id (UUID) - Foreign Key to profiles(id)
- content (TEXT)
- created_at (TIMESTAMP)
```

### Storage Buckets

- `post-images` - Public bucket for post images

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed
- pnpm installed (`npm install -g pnpm`)
- Expo CLI installed (`npm install -g expo-cli`)
- A Supabase account and project
- iOS Simulator (Mac) or Android Emulator / Physical Device

### Installation

1. **Clone the repository**

```bash
git clone <repository-url>
cd framez
```

2. **Install dependencies**

```bash
pnpm install
```

3. **Set up environment variables**

Create a `.env.local` file in the root directory:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. **Set up Supabase**

Run the following SQL in your Supabase SQL Editor:

```sql
-- Create profiles table
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT,
  email TEXT,
  avatar TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create posts table
CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create likes table
CREATE TABLE likes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(post_id, user_id)
);

-- Create comments table
CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can insert their own profile" ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can view all profiles" ON profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can update their own profile" ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id);

-- Posts policies
CREATE POLICY "Anyone can view posts" ON posts FOR SELECT USING (true);
CREATE POLICY "Users can create posts" ON posts FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own posts" ON posts FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own posts" ON posts FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Likes policies
CREATE POLICY "Anyone can view likes" ON likes FOR SELECT USING (true);
CREATE POLICY "Users can like posts" ON likes FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can unlike posts" ON likes FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Comments policies
CREATE POLICY "Anyone can view comments" ON comments FOR SELECT USING (true);
CREATE POLICY "Users can create comments" ON comments FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own comments" ON comments FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own comments" ON comments FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Create storage bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('post-images', 'post-images', true);

-- Storage policies (configure via Dashboard -> Storage -> Policies)
-- 1. Allow public to read: bucket_id = 'post-images'
-- 2. Allow authenticated users to insert: bucket_id = 'post-images' AND auth.role() = 'authenticated'
```

5. **Configure Supabase Authentication**

In Supabase Dashboard:

- Go to **Authentication** → **URL Configuration**
- Add redirect URLs:
  - `framez://auth/callback`
  - `exp://localhost:8081/--/auth/callback`

6. **Optional: Set up Database Trigger for Auto Profile Creation**

```sql
-- Create function to auto-create profile
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, email, avatar)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'username',
    NEW.email,
    NULL
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

### Running the App

**Development with Expo Go:**

```bash
pnpm start
```

Then:

- Press `i` for iOS simulator
- Press `a` for Android emulator
- Scan QR code with Expo Go app on your physical device

**Build for Production:**

```bash
# iOS
eas build --platform ios

# Android
eas build --platform android
```

## 📁 Project Structure

```
framez/
├── app/                        # App routes (Expo Router)
│   ├── (auth)/                # Auth group (login, register)
│   │   ├── _layout.tsx       # Auth layout
│   │   ├── login.tsx         # Login screen
│   │   └── register.tsx      # Register screen
│   ├── (tabs)/               # Main app tabs
│   │   ├── _layout.tsx       # Tabs layout with navigation
│   │   ├── index.tsx         # Home feed
│   │   └── profile.tsx       # User profile
│   ├── auth/                 # Auth callbacks
│   │   └── callback.tsx      # Email verification callback
│   ├── _layout.tsx           # Root layout with providers
│   └── index.tsx             # Entry point
├── assets/                    # Images, fonts, etc.
├── components/                # Reusable components
│   ├── PostCard.tsx          # Post display component
│   ├── PostForm.tsx          # Post creation form
│   └── ui/                   # UI primitives
├── contexts/                  # React contexts
│   └── AuthContext.tsx       # Authentication context
├── lib/                       # Utilities & config
│   ├── definitions.ts        # TypeScript types
│   └── supabase.ts           # Supabase client
├── hooks/                     # Custom React hooks
├── constants/                 # App constants
│   └── theme.ts              # Theme configuration
├── app.json                  # Expo configuration
├── package.json              # Dependencies
└── tsconfig.json             # TypeScript config
```

## 🎨 Color Palette

### Light Mode

- **Primary:** `#6366f1` (Indigo)
- **Background:** `#f8fafc` (Slate 50)
- **Card:** `#ffffff` (White)
- **Text:** `#0f172a` (Slate 900)
- **Border:** `#e2e8f0` (Slate 200)

### Dark Mode

- **Primary:** `#818cf8` (Indigo Light)
- **Background:** `#0f172a` (Slate 900)
- **Card:** `#1e293b` (Slate 800)
- **Text:** `#f1f5f9` (Slate 100)
- **Border:** `#334155` (Slate 700)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- [Expo](https://expo.dev/) for the amazing development platform
- [Supabase](https://supabase.com/) for the backend infrastructure
- [Ionicons](https://ionic.io/ionicons) for the beautiful icons

---

Built with ❤️ by uCodes using React Native & Expo

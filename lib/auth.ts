import { supabase } from "./supabase";

class Auth {
  async loginWithGithub() {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "github",
      });

      console.log("GitHub login data:", data);
      if (error) {
        throw error;
      }
    } catch (error) {
      console.error("Error during GitHub login:", error);
    }
  }

  async login(email: string, password: string) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      console.log("Login data:", data);
      if (error) {
        throw error;
      }

      return data;
    } catch (error) {
      console.error("Error during login:", error);
    }
  }

  async register(email: string, password: string, username?: string) {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (username) {
        // Update the user's profile with the username
        await supabase.from("profiles").upsert({
          id: data.user?.id,
          username: username,
        });
      }

      console.log("Registration data:", data);
      if (error) {
        throw error;
      }
    } catch (error) {
      console.error("Error during registration:", error);
    }
  }

  logout() {
    supabase.auth.signOut().then(({ error }) => {
      if (error) {
        console.error("Error during logout:", error);
      } else {
        console.log("User logged out successfully");
      }
    });
  }
}

export const auth = new Auth();

import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AuthProvider } from "@/contexts/AuthContext";
import { useColorScheme } from "@/hooks/use-color-scheme";

// Custom color palette from Coolors
const Colors = {
  federalBlue: "#03045e",
  marianBlue: "#023e8a",
  honoluluBlue: "#0077b6",
  blueGreen: "#0096c7",
  pacificCyan: "#00b4d8",
  vividSkyBlue: "#48cae4",
  nonPhotoBlue: "#90e0ef",
  nonPhotoBlue2: "#ade8f4",
  lightCyan: "#caf0f8",
};

// Custom Light Theme
const CustomLightTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: Colors.pacificCyan,
    background: "#FFFFFF",
    card: Colors.lightCyan,
    text: Colors.federalBlue,
    border: Colors.vividSkyBlue,
    notification: Colors.honoluluBlue,
  },
};

// Custom Dark Theme
const CustomDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: Colors.vividSkyBlue,
    background: "#000000",
    card: Colors.marianBlue,
    text: Colors.lightCyan,
    border: Colors.honoluluBlue,
    notification: Colors.pacificCyan,
  },
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <SafeAreaProvider>
      <ThemeProvider
        value={colorScheme === "dark" ? CustomDarkTheme : CustomLightTheme}
      >
        <AuthProvider>
          <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
          <Stack
            screenOptions={{
              contentStyle: {
                paddingTop: 0,
              },
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            <Stack.Screen name="modal" options={{ presentation: "modal" }} />
          </Stack>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

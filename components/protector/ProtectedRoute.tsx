import { useAuth } from "@/contexts/AuthContext";
import { Redirect } from "expo-router";
import React from "react";

import { Text, View } from "react-native";

export default function ProtectedRoute({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated } = useAuth();

  //   redirect to login page
  if (!isAuthenticated) {
    // navigation logic to redirect to login page
    <Redirect href="/login" />;
  }
  return (
    <View>
      <Text>ProtectedRoute</Text>
    </View>
  );
}

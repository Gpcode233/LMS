import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import AppNavigator from "./src/navigation/AppNavigator";
import { AuthProvider } from "./src/context/AuthContext";
import { LMSProvider } from "./src/context/LMSContext";

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <LMSProvider>
          <NavigationContainer>
            <AppNavigator />
          </NavigationContainer>
        </LMSProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

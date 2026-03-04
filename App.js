import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { PaystackProvider } from "react-native-paystack-webview";
import AppNavigator from "./src/navigation/AppNavigator";
import { AuthProvider } from "./src/context/AuthContext";
import { LMSProvider } from "./src/context/LMSContext";
import { ENV } from "./src/config/env";

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <LMSProvider>
          <PaystackProvider publicKey={ENV.PAYSTACK_PUBLIC_KEY || "pk_test_placeholder"}>
            <NavigationContainer>
              <AppNavigator />
            </NavigationContainer>
          </PaystackProvider>
        </LMSProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

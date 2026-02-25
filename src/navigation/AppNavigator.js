import React, { useMemo } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";
import { THEME } from "../theme";

import WelcomeScreen from "../screens/WelcomeScreen";
import LoginScreen from "../screens/LoginScreen";
import SignupScreen from "../screens/SignupScreen";
import DashboardScreen from "../screens/DashboardScreen";
import CreateClassScreen from "../screens/CreateClassScreen";
import JoinClassScreen from "../screens/JoinClassScreen";
import ClassDetailScreen from "../screens/ClassDetailScreen";
import UploadMaterialScreen from "../screens/UploadMaterialScreen";
import AssignmentScreen from "../screens/AssignmentScreen";
import AIChatScreen from "../screens/AIChatScreen";
import PaymentsScreen from "../screens/PaymentsScreen";
import ProfileScreen from "../screens/ProfileScreen";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  const { user } = useAuth();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        headerStyle: { backgroundColor: THEME.bg },
        headerShadowVisible: false,
        headerTitleStyle: { color: THEME.text, fontWeight: "700" },
        tabBarStyle: {
          height: 74,
          paddingTop: 8,
          paddingBottom: 12,
          backgroundColor: "#ffffff",
          borderTopColor: THEME.border,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
        tabBarActiveTintColor: THEME.primary,
        tabBarInactiveTintColor: THEME.textMuted,
        tabBarIcon: ({ color, size, focused }) => {
          const iconName =
            route.name === "Home"
              ? focused
                ? "home"
                : "home-outline"
              : route.name === "Classes"
                ? focused
                  ? "library"
                  : "library-outline"
                : route.name === "AI"
                  ? focused
                    ? "sparkles"
                    : "sparkles-outline"
                  : route.name === "Payments"
                    ? focused
                      ? "card"
                      : "card-outline"
                    : focused
                      ? "person"
                      : "person-outline";
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={DashboardScreen} />
      <Tab.Screen
        name="Classes"
        component={user?.role === "lecturer" ? CreateClassScreen : JoinClassScreen}
        options={{ headerShown: true }}
      />
      <Tab.Screen name="AI" component={AIChatScreen} />
      <Tab.Screen name="Payments" component={PaymentsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { user, loading } = useAuth();

  const screenOptions = useMemo(
    () => ({
      headerStyle: { backgroundColor: THEME.bg },
      headerTintColor: THEME.text,
      contentStyle: { backgroundColor: THEME.bg },
    }),
    []
  );

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: THEME.bg }}>
        <ActivityIndicator color={THEME.primary} size="large" />
        <Text style={{ color: THEME.textMuted, marginTop: 8 }}>Preparing workspace...</Text>
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      {!user ? (
        <>
          <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Login" component={LoginScreen} options={{ title: "Login" }} />
          <Stack.Screen name="Signup" component={SignupScreen} options={{ title: "Create Account" }} />
        </>
      ) : (
        <>
          <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
          <Stack.Screen name="ClassDetail" component={ClassDetailScreen} options={{ title: "Class Details" }} />
          <Stack.Screen name="UploadMaterial" component={UploadMaterialScreen} options={{ title: "Upload Material" }} />
          <Stack.Screen name="Assignment" component={AssignmentScreen} options={{ title: "Assignment" }} />
        </>
      )}
    </Stack.Navigator>
  );
}

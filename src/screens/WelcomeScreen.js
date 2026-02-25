import React from "react";
import { Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import Button from "../components/Button";

export default function WelcomeScreen({ navigation }) {
  return (
    <LinearGradient colors={["#020617", "#1e3a8a", "#2563eb"]} style={{ flex: 1, padding: 22, justifyContent: "space-between" }}>
      <View style={{ marginTop: 60 }}>
        <View style={{ width: 62, height: 62, borderRadius: 16, backgroundColor: "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center", marginBottom: 18 }}>
          <Ionicons name="school-outline" size={30} color="#fff" />
        </View>
        <Text style={{ color: "#c7d2fe", fontSize: 15, marginBottom: 6 }}>EduBridge</Text>
        <Text style={{ color: "#fff", fontSize: 36, fontWeight: "800", lineHeight: 42 }}>Learn better on mobile.</Text>
        <Text style={{ color: "#dbeafe", marginTop: 10, lineHeight: 21 }}>
          A clean student-lecturer LMS for classes, assignments, AI study support, and school fee payments.
        </Text>
      </View>

      <View style={{ marginBottom: 22, gap: 10 }}>
        <Button title="Login" icon="log-in-outline" onPress={() => navigation.navigate("Login")} style={{ backgroundColor: "#fff" }} type="soft" />
        <Button title="Create Account" icon="person-add-outline" onPress={() => navigation.navigate("Signup")} type="outline" style={{ borderColor: "#93c5fd" }} />
      </View>
    </LinearGradient>
  );
}

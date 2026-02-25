import React, { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Input from "../components/Input";
import Button from "../components/Button";
import Card from "../components/Card";
import { THEME } from "../theme";
import { useAuth } from "../context/AuthContext";

export default function SignupScreen() {
  const { signup } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const onSignup = async () => {
    if (!name || !email || !password) {
      Alert.alert("Missing fields", "Please complete all fields.");
      return;
    }

    try {
      setLoading(true);
      await signup({ name, email, password, role });
    } catch (error) {
      Alert.alert("Signup failed", error.message);
    } finally {
      setLoading(false);
    }
  };

  const roleOption = (value, label) => {
    const active = value === role;
    return (
      <Pressable
        onPress={() => setRole(value)}
        style={{
          flex: 1,
          borderWidth: 1,
          borderColor: active ? "#bfdbfe" : THEME.border,
          backgroundColor: active ? "#eff6ff" : "#fff",
          borderRadius: 12,
          alignItems: "center",
          paddingVertical: 10,
        }}
      >
        <Text style={{ color: active ? THEME.primaryDark : THEME.textSoft, fontWeight: "700" }}>{label}</Text>
      </Pressable>
    );
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: THEME.bg }}>
      <LinearGradient colors={["#eef2ff", "#f8fafc"]} style={{ flex: 1, padding: 16, justifyContent: "center" }}>
        <Card>
          <Text style={{ color: THEME.text, fontSize: 27, fontWeight: "800", marginBottom: 6 }}>Create Account</Text>
          <Text style={{ color: THEME.textSoft, marginBottom: 14 }}>Pick a role and get started.</Text>

          <Input icon="person-outline" placeholder="Full name" value={name} onChangeText={setName} />
          <Input icon="mail-outline" placeholder="Email" keyboardType="email-address" value={email} onChangeText={setEmail} style={{ marginTop: 10 }} />
          <Input
            icon="lock-closed-outline"
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            rightIcon={showPassword ? "eye-off-outline" : "eye-outline"}
            onRightIconPress={() => setShowPassword((value) => !value)}
            style={{ marginTop: 10 }}
          />

          <View style={{ flexDirection: "row", gap: 8, marginTop: 10 }}>
            {roleOption("student", "Student")}
            {roleOption("lecturer", "Lecturer")}
          </View>

          <Button title="Create Account" icon="checkmark-outline" onPress={onSignup} loading={loading} style={{ marginTop: 12 }} />
        </Card>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

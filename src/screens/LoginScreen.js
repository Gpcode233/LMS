import React, { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Input from "../components/Input";
import Button from "../components/Button";
import Card from "../components/Card";
import { THEME } from "../theme";
import { useAuth } from "../context/AuthContext";

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const onLogin = async () => {
    if (!email || !password) {
      Alert.alert("Missing fields", "Please enter email and password.");
      return;
    }

    try {
      setLoading(true);
      await login({ email, password });
    } catch (error) {
      Alert.alert("Login failed", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: THEME.bg }}>
      <LinearGradient colors={["#eef2ff", "#f8fafc"]} style={{ flex: 1, padding: 16, justifyContent: "center" }}>
        <Card>
          <Text style={{ color: THEME.text, fontSize: 27, fontWeight: "800", marginBottom: 6 }}>Welcome Back</Text>
          <Text style={{ color: THEME.textSoft, marginBottom: 14 }}>Login to continue your learning flow.</Text>

          <Input icon="mail-outline" placeholder="Email" keyboardType="email-address" value={email} onChangeText={setEmail} />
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

          <Button title="Login" icon="arrow-forward-outline" onPress={onLogin} loading={loading} style={{ marginTop: 12 }} />

          <View style={{ marginTop: 14 }}>
            <Text style={{ color: THEME.textMuted }}>Demo Teacher: teacher@edubridge.com / teacher123</Text>
            <Text style={{ color: THEME.textMuted, marginTop: 2 }}>Demo Student: student@edubridge.com / student123</Text>
          </View>
        </Card>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

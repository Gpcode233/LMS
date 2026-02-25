import React from "react";
import { ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Card from "../components/Card";
import Button from "../components/Button";
import { useAuth } from "../context/AuthContext";
import { useLMS } from "../context/LMSContext";
import { THEME } from "../theme";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const { classes, payments } = useLMS();

  const myClasses =
    user?.role === "lecturer"
      ? classes.filter((item) => item.lecturerId === user.id)
      : classes.filter((item) => item.joinedStudentIds.includes(user.id));

  const totalPaid = payments
    .filter((item) => item.userId === user.id)
    .reduce((acc, item) => acc + item.amount, 0);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: THEME.bg }} contentContainerStyle={{ padding: 16, paddingTop: insets.top + 8, paddingBottom: 26 }}>
      <Text style={{ color: THEME.text, fontWeight: "800", fontSize: 28, marginBottom: 12 }}>Profile</Text>

      <Card style={{ marginBottom: 12 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: "#dbeafe", alignItems: "center", justifyContent: "center" }}>
            <Ionicons name="person-outline" size={22} color={THEME.primaryDark} />
          </View>
          <View>
            <Text style={{ color: THEME.text, fontWeight: "800", fontSize: 18 }}>{user?.name}</Text>
            <Text style={{ color: THEME.textMuted }}>{user?.email}</Text>
          </View>
        </View>
      </Card>

      <Card style={{ marginBottom: 12 }}>
        <Text style={{ color: THEME.textMuted, marginBottom: 4 }}>Role</Text>
        <Text style={{ color: THEME.text, fontWeight: "700", textTransform: "capitalize" }}>{user?.role}</Text>
        <Text style={{ color: THEME.textMuted, marginTop: 10, marginBottom: 4 }}>Classes</Text>
        <Text style={{ color: THEME.text, fontWeight: "700" }}>{myClasses.length}</Text>
        <Text style={{ color: THEME.textMuted, marginTop: 10, marginBottom: 4 }}>Total Payments</Text>
        <Text style={{ color: THEME.text, fontWeight: "700" }}>N{totalPaid.toLocaleString()}</Text>
      </Card>

      <Button title="Logout" icon="log-out-outline" type="outline" onPress={logout} />
    </ScrollView>
  );
}

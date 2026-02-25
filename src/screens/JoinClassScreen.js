import React, { useMemo, useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Input from "../components/Input";
import Button from "../components/Button";
import Card from "../components/Card";
import ClassCard from "../components/ClassCard";
import { useAuth } from "../context/AuthContext";
import { useLMS } from "../context/LMSContext";
import { THEME } from "../theme";

export default function JoinClassScreen({ navigation }) {
  const { user } = useAuth();
  const { classes, joinClass } = useLMS();
  const [code, setCode] = useState("");

  const joinedClasses = useMemo(
    () => classes.filter((item) => item.joinedStudentIds.includes(user.id)),
    [classes, user.id]
  );

  const onJoin = async () => {
    if (!/^\d{5}$/.test(code.trim())) {
      Alert.alert("Invalid code", "Enter a valid 5-digit class code.");
      return;
    }

    try {
      const joined = await joinClass({ code, studentId: user.id });
      setCode("");
      Alert.alert("Class joined", `${joined.name} is now in your classes.`);
      navigation.navigate("ClassDetail", { classId: joined.id });
    } catch (error) {
      Alert.alert("Join failed", error.message);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: THEME.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 28 }}>
      <Card style={{ marginBottom: 14 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <Ionicons name="key-outline" size={18} color={THEME.primary} />
          <Text style={{ color: THEME.text, fontWeight: "800", fontSize: 17 }}>Join a Class</Text>
        </View>
        <Text style={{ color: THEME.textSoft, marginBottom: 12 }}>Enter your lecturer's 5-digit class code.</Text>
        <Input
          placeholder="Class code"
          icon="key-outline"
          keyboardType="number-pad"
          value={code}
          onChangeText={setCode}
          maxLength={5}
        />
        <Button title="Join Class" icon="enter-outline" onPress={onJoin} style={{ marginTop: 12 }} />
      </Card>

      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <Text style={{ color: THEME.text, fontWeight: "800", fontSize: 17 }}>My Classes</Text>
        <Text style={{ color: THEME.textMuted }}>{joinedClasses.length}</Text>
      </View>

      {joinedClasses.length === 0 ? (
        <Card>
          <Text style={{ color: THEME.textSoft }}>No joined classes yet.</Text>
        </Card>
      ) : (
        joinedClasses.map((item) => (
          <View key={item.id} style={{ marginBottom: 10 }}>
            <ClassCard item={item} onOpen={() => navigation.navigate("ClassDetail", { classId: item.id })} compact />
          </View>
        ))
      )}
    </ScrollView>
  );
}

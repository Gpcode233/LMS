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

export default function CreateClassScreen({ navigation }) {
  const { user } = useAuth();
  const { classes, createClass } = useLMS();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const myClasses = useMemo(() => classes.filter((item) => item.lecturerId === user.id), [classes, user.id]);

  const onCreate = async () => {
    if (!name.trim()) {
      Alert.alert("Name required", "Please add a class name.");
      return;
    }

    const created = await createClass({ name, description, lecturer: user });
    setName("");
    setDescription("");
    Alert.alert("Class created", `Class code: ${created.code}`);
    navigation.navigate("ClassDetail", { classId: created.id });
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: THEME.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 28 }}>
      <Card style={{ marginBottom: 14 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 }}>
          <Ionicons name="add-circle-outline" size={18} color={THEME.primary} />
          <Text style={{ color: THEME.text, fontWeight: "800", fontSize: 17 }}>Create Class</Text>
        </View>
        <Text style={{ color: THEME.textSoft, marginBottom: 12 }}>Create a new class and share the generated code.</Text>
        <Input placeholder="Class name" icon="book-outline" value={name} onChangeText={setName} />
        <Input
          placeholder="Description"
          icon="document-text-outline"
          value={description}
          onChangeText={setDescription}
          multiline
          style={{ marginTop: 10 }}
        />
        <Button title="Create Class" icon="checkmark-outline" onPress={onCreate} style={{ marginTop: 12 }} />
      </Card>

      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <Text style={{ color: THEME.text, fontWeight: "800", fontSize: 17 }}>My Classes</Text>
        <Text style={{ color: THEME.textMuted }}>{myClasses.length}</Text>
      </View>

      {myClasses.length === 0 ? (
        <Card>
          <Text style={{ color: THEME.textSoft }}>No classes created yet.</Text>
        </Card>
      ) : (
        myClasses.map((item) => (
          <View key={item.id} style={{ marginBottom: 10 }}>
            <ClassCard item={item} onOpen={() => navigation.navigate("ClassDetail", { classId: item.id })} compact />
          </View>
        ))
      )}
    </ScrollView>
  );
}

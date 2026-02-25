import React, { useMemo } from "react";
import { ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Card from "../components/Card";
import Button from "../components/Button";
import { useAuth } from "../context/AuthContext";
import { useLMS } from "../context/LMSContext";
import { THEME } from "../theme";

function Section({ title, data, emptyText, renderItem }) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={{ fontWeight: "800", fontSize: 16, color: THEME.text, marginBottom: 8 }}>{title}</Text>
      {data.length === 0 ? <Card><Text style={{ color: THEME.textSoft }}>{emptyText}</Text></Card> : data.map(renderItem)}
    </View>
  );
}

export default function ClassDetailScreen({ route, navigation }) {
  const { user } = useAuth();
  const { classes } = useLMS();
  const classId = route.params?.classId;

  const selectedClass = useMemo(() => classes.find((item) => item.id === classId), [classes, classId]);

  if (!selectedClass) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: THEME.bg }}>
        <Text style={{ color: THEME.textMuted }}>Class not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: THEME.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 28 }}>
      <Card style={{ marginBottom: 12 }}>
        <Text style={{ fontSize: 21, fontWeight: "800", color: THEME.text }}>{selectedClass.name}</Text>
        <Text style={{ color: THEME.textSoft, marginTop: 6 }}>{selectedClass.description || "No description"}</Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 10 }}>
          <Ionicons name="key-outline" size={15} color={THEME.primary} />
          <Text style={{ color: THEME.primaryDark, fontWeight: "800" }}>Class code: {selectedClass.code}</Text>
        </View>
      </Card>

      <View style={{ flexDirection: "row", gap: 10, marginBottom: 14 }}>
        {user?.role === "lecturer" ? (
          <View style={{ flex: 1 }}>
            <Button title="Upload Material" icon="cloud-upload-outline" onPress={() => navigation.navigate("UploadMaterial", { classId: selectedClass.id })} />
          </View>
        ) : (
          <View style={{ flex: 1 }}>
            <Button title="Submit Assignment" icon="document-attach-outline" onPress={() => navigation.navigate("Assignment", { classId: selectedClass.id })} />
          </View>
        )}
      </View>

      <Section
        title="Materials"
        data={selectedClass.materials}
        emptyText="No materials uploaded yet."
        renderItem={(item) => (
          <Card key={item.id} style={{ marginBottom: 8 }}>
            <Text style={{ fontWeight: "700", color: THEME.text }}>{item.name}</Text>
            <Text style={{ color: THEME.textMuted, marginTop: 4 }}>Uploaded by {item.uploadedBy}</Text>
          </Card>
        )}
      />

      <Section
        title="Submissions"
        data={
          user?.role === "lecturer"
            ? selectedClass.submissions
            : selectedClass.submissions.filter((item) => item.studentId === user.id)
        }
        emptyText={user?.role === "lecturer" ? "No student submissions yet." : "You have no submissions yet."}
        renderItem={(item) => (
          <Card key={item.id} style={{ marginBottom: 8 }}>
            <Text style={{ fontWeight: "700", color: THEME.text }}>{item.name}</Text>
            <Text style={{ color: THEME.textMuted, marginTop: 4 }}>
              {user?.role === "lecturer" ? `By ${item.studentName}` : "Submitted"}
            </Text>
          </Card>
        )}
      />

      <Section
        title="Announcements"
        data={selectedClass.announcements}
        emptyText="No announcements yet."
        renderItem={(item) => (
          <Card key={item.id} style={{ marginBottom: 8 }}>
            <Text style={{ color: THEME.text }}>{item.text}</Text>
          </Card>
        )}
      />
    </ScrollView>
  );
}

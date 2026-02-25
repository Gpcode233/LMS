import React, { useState } from "react";
import { Alert, Text, View } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import Card from "../components/Card";
import Button from "../components/Button";
import { useAuth } from "../context/AuthContext";
import { useLMS } from "../context/LMSContext";
import { THEME } from "../theme";

export default function AssignmentScreen({ route, navigation }) {
  const { user } = useAuth();
  const { submitAssignment } = useLMS();
  const classId = route.params?.classId;
  const [selectedFile, setSelectedFile] = useState(null);

  const pickFile = async () => {
    const result = await DocumentPicker.getDocumentAsync({ type: "*/*", copyToCacheDirectory: true });
    if (!result.canceled) setSelectedFile(result.assets[0]);
  };

  const submit = async () => {
    if (!selectedFile) {
      Alert.alert("No file selected", "Please choose an assignment file.");
      return;
    }

    await submitAssignment({ classId, file: selectedFile, student: user });
    Alert.alert("Submitted", "Assignment submitted successfully.");
    navigation.goBack();
  };

  return (
    <View style={{ flex: 1, backgroundColor: THEME.bg, padding: 16 }}>
      <Card style={{ marginBottom: 12 }}>
        <Text style={{ color: THEME.text, fontWeight: "800", fontSize: 18, marginBottom: 6 }}>Submit Assignment</Text>
        <Text style={{ color: THEME.textSoft }}>Attach and submit your assignment file.</Text>
        <Button title="Choose File" icon="document-attach-outline" onPress={pickFile} style={{ marginTop: 12 }} />
      </Card>

      {selectedFile ? (
        <Card style={{ marginBottom: 12 }}>
          <Text style={{ fontWeight: "700", color: THEME.text }}>{selectedFile.name}</Text>
          <Text style={{ color: THEME.textMuted, marginTop: 4 }}>{selectedFile.mimeType || "Unknown type"}</Text>
        </Card>
      ) : null}

      <Button title="Submit" icon="send-outline" onPress={submit} />
    </View>
  );
}

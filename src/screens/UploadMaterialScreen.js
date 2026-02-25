import React, { useState } from "react";
import { Alert, Text, View } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import Card from "../components/Card";
import Button from "../components/Button";
import { useAuth } from "../context/AuthContext";
import { useLMS } from "../context/LMSContext";
import { THEME } from "../theme";

export default function UploadMaterialScreen({ route, navigation }) {
  const { user } = useAuth();
  const { addMaterial } = useLMS();
  const classId = route.params?.classId;
  const [selectedFile, setSelectedFile] = useState(null);

  const pickFile = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: [
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.ms-powerpoint",
        "image/*",
        "application/msword",
      ],
      copyToCacheDirectory: true,
    });

    if (!result.canceled) setSelectedFile(result.assets[0]);
  };

  const upload = async () => {
    if (!selectedFile) {
      Alert.alert("No file selected", "Please choose a file first.");
      return;
    }

    await addMaterial({ classId, file: selectedFile, user });
    Alert.alert("Uploaded", "Material uploaded successfully.");
    navigation.goBack();
  };

  return (
    <View style={{ flex: 1, backgroundColor: THEME.bg, padding: 16 }}>
      <Card style={{ marginBottom: 12 }}>
        <Text style={{ color: THEME.text, fontWeight: "800", fontSize: 18, marginBottom: 6 }}>Upload Material</Text>
        <Text style={{ color: THEME.textSoft }}>Upload PDF, DOCX, PPT, or image files.</Text>
        <Button title="Choose File" icon="folder-open-outline" onPress={pickFile} style={{ marginTop: 12 }} />
      </Card>

      {selectedFile ? (
        <Card style={{ marginBottom: 12 }}>
          <Text style={{ fontWeight: "700", color: THEME.text }}>{selectedFile.name}</Text>
          <Text style={{ color: THEME.textMuted, marginTop: 4 }}>{selectedFile.mimeType || "Unknown type"}</Text>
        </Card>
      ) : null}

      <Button title="Upload" icon="cloud-upload-outline" onPress={upload} />
    </View>
  );
}

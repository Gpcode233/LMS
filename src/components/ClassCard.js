import React from "react";
import { Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Card from "./Card";
import Button from "./Button";
import { THEME } from "../theme";

export default function ClassCard({ item, onOpen, compact = false }) {
  return (
    <Card style={{ padding: 0, overflow: "hidden" }}>
      <LinearGradient colors={["#ffffff", "#f7faff"]} style={{ padding: 16 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 8 }}>
          <Text style={{ fontWeight: "800", fontSize: 17, color: THEME.text }}>{item.name}</Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <Ionicons name="key-outline" size={15} color={THEME.textMuted} />
            <Text style={{ color: THEME.textMuted, fontWeight: "600" }}>{item.code}</Text>
          </View>
        </View>

        <Text style={{ color: THEME.textSoft, marginBottom: 12 }} numberOfLines={2}>
          {item.description || "No description"}
        </Text>

        <Button title="Open Class" icon="arrow-forward-outline" onPress={onOpen} style={{ height: compact ? 46 : 50 }} />
      </LinearGradient>
    </Card>
  );
}

import React from "react";
import { TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { THEME } from "../theme";

export default function Input({ icon, rightIcon, onRightIconPress, style, multiline = false, ...props }) {
  return (
    <View
      style={[
        {
          flexDirection: "row",
          alignItems: multiline ? "flex-start" : "center",
          gap: 10,
          borderWidth: 1,
          borderColor: THEME.border,
          borderRadius: 14,
          backgroundColor: "#fff",
          paddingHorizontal: 12,
          minHeight: multiline ? 110 : 52,
          paddingTop: multiline ? 12 : 0,
        },
        style,
      ]}
    >
      {icon ? <Ionicons name={icon} size={18} color={THEME.textMuted} style={{ marginTop: multiline ? 2 : 0 }} /> : null}
      <TextInput
        placeholderTextColor={THEME.textMuted}
        autoCapitalize="none"
        multiline={multiline}
        textAlignVertical={multiline ? "top" : "center"}
        style={{ flex: 1, color: THEME.text, fontSize: 15, paddingVertical: multiline ? 0 : 12 }}
        {...props}
      />
      {rightIcon ? (
        <Ionicons name={rightIcon} size={18} color={THEME.textMuted} onPress={onRightIconPress} style={{ marginTop: multiline ? 2 : 0 }} />
      ) : null}
    </View>
  );
}

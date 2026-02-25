import React from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SHADOW, THEME } from "../theme";

const TYPES = {
  primary: {
    backgroundColor: THEME.primary,
    borderWidth: 0,
    borderColor: "transparent",
    textColor: "#fff",
    iconColor: "#fff",
  },
  outline: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: THEME.border,
    textColor: THEME.text,
    iconColor: THEME.text,
  },
  soft: {
    backgroundColor: THEME.surfaceSoft,
    borderWidth: 1,
    borderColor: "#d3e1ff",
    textColor: THEME.primaryDark,
    iconColor: THEME.primaryDark,
  },
};

export default function Button({
  title,
  onPress,
  icon,
  type = "primary",
  disabled = false,
  loading = false,
  style,
}) {
  const palette = TYPES[type] || TYPES.primary;

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      disabled={disabled || loading}
      onPress={onPress}
      style={[
        {
          height: 52,
          borderRadius: 14,
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "row",
          gap: 8,
          backgroundColor: palette.backgroundColor,
          borderWidth: palette.borderWidth,
          borderColor: palette.borderColor,
          opacity: disabled ? 0.5 : 1,
        },
        type === "primary" ? SHADOW : null,
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={palette.iconColor} /> : null}
      {!loading && icon ? <Ionicons name={icon} size={18} color={palette.iconColor} /> : null}
      <Text style={{ color: palette.textColor, fontWeight: "700", fontSize: 15 }}>{title}</Text>
    </TouchableOpacity>
  );
}

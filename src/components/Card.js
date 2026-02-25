import React from "react";
import { View } from "react-native";
import { SHADOW, THEME } from "../theme";

export default function Card({ children, style, soft = false }) {
  return (
    <View
      style={[
        {
          backgroundColor: soft ? THEME.surfaceSoft : THEME.surface,
          borderWidth: 1,
          borderColor: THEME.border,
          borderRadius: 18,
          padding: 16,
        },
        SHADOW,
        style,
      ]}
    >
      {children}
    </View>
  );
}

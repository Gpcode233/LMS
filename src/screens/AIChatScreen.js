import React, { useMemo, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, Text, TouchableOpacity, View } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Input from "../components/Input";
import Card from "../components/Card";
import Button from "../components/Button";
import { useAuth } from "../context/AuthContext";
import { THEME } from "../theme";

function buildAssistantReply(text) {
  const prompt = text.toLowerCase();
  if (prompt.includes("summary")) return "Summary: Focus on definitions, arguments, and a practical example to review.";
  if (prompt.includes("quiz")) return "Quiz set: 1) Explain the core concept. 2) Compare two ideas. 3) Apply to a real scenario.";
  if (prompt.includes("key points")) return "Key points: concept, method, evidence, and conclusion.";
  if (prompt.includes("simple") || prompt.includes("explain")) return "Simple breakdown: what it is, why it matters, and how to use it.";
  return "Ask me to summarize notes, explain simply, generate quizzes, or extract key points.";
}

export default function AIChatScreen() {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const [message, setMessage] = useState("");
  const [note, setNote] = useState(null);
  const [messages, setMessages] = useState(() => [
    {
      id: "ai-0",
      role: "assistant",
      text: "Upload your notes and ask for summaries, key points, or quizzes.",
    },
  ]);
  const [sessions, setSessions] = useState(() => [
    {
      id: "session-0",
      title: "New conversation",
      updatedAt: Date.now(),
      messages: [
        {
          id: "ai-0",
          role: "assistant",
          text: "Upload your notes and ask for summaries, key points, or quizzes.",
        },
      ],
      noteName: null,
    },
  ]);
  const [activeSessionId, setActiveSessionId] = useState("session-0");
  const [historyOpen, setHistoryOpen] = useState(false);

  const canSend = useMemo(() => message.trim().length > 0, [message]);
  const assistantTitle = user?.role === "lecturer" ? "Teaching Assistant" : "Study Smarter";

  const updateActiveSession = (nextMessages, nextNote = note) => {
    setSessions((prev) =>
      prev.map((session) => {
        if (session.id !== activeSessionId) return session;
        const latestUser = [...nextMessages].reverse().find((item) => item.role === "user");
        return {
          ...session,
          title: latestUser ? latestUser.text.slice(0, 28) : "New conversation",
          updatedAt: Date.now(),
          messages: nextMessages,
          noteName: nextNote?.name || null,
        };
      })
    );
  };

  const pickNote = async () => {
    const result = await DocumentPicker.getDocumentAsync({ type: ["application/pdf", "text/plain"], copyToCacheDirectory: true });
    if (result.canceled) return;
    const selectedNote = result.assets[0];
    setNote(selectedNote);
    updateActiveSession(messages, selectedNote);
  };

  const startNewConversation = () => {
    const id = `session-${Date.now()}`;
    const starterMessages = [
      {
        id: `ai-start-${Date.now()}`,
        role: "assistant",
        text: "Upload your notes and ask for summaries, key points, or quizzes.",
      },
    ];
    const nextSession = {
      id,
      title: "New conversation",
      updatedAt: Date.now(),
      messages: starterMessages,
      noteName: null,
    };
    setSessions((prev) => [nextSession, ...prev]);
    setActiveSessionId(id);
    setMessages(starterMessages);
    setMessage("");
    setNote(null);
    setHistoryOpen(false);
  };

  const openSession = (session) => {
    setActiveSessionId(session.id);
    setMessages(session.messages);
    setNote(session.noteName ? { name: session.noteName } : null);
    setHistoryOpen(false);
  };

  const send = () => {
    if (!canSend) return;

    const text = message.trim();
    const userMessage = { id: `u-${Date.now()}`, role: "user", text };
    const assistantMessage = {
      id: `a-${Date.now()}-1`,
      role: "assistant",
      text: `${buildAssistantReply(text)}${note ? ` (Context: ${note.name})` : ""}`,
    };

    const nextMessages = [...messages, userMessage, assistantMessage];
    setMessages(nextMessages);
    updateActiveSession(nextMessages);
    setMessage("");
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: THEME.bg }}>
      <View style={{ paddingHorizontal: 16, paddingTop: insets.top + 8, paddingBottom: 10 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <Text style={{ color: THEME.text, fontWeight: "800", fontSize: 28 }}>AI</Text>
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => setHistoryOpen(true)}
            style={{
              width: 38,
              height: 38,
              borderRadius: 19,
              borderWidth: 1,
              borderColor: THEME.border,
              backgroundColor: "#fff",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Ionicons name="time-outline" size={18} color={THEME.primaryDark} />
          </TouchableOpacity>
        </View>

        <LinearGradient colors={["#17357c", "#2563eb"]} style={{ padding: 16, borderRadius: 24 }}>
          <Text style={{ color: "#bfdbfe", marginBottom: 4 }}>AI Learning Assistant</Text>
          <Text style={{ color: "#fff", fontSize: 24, fontWeight: "800" }}>{assistantTitle}</Text>
          <Text style={{ color: "#dbeafe", marginTop: 4 }}>
            {user?.role === "lecturer" ? "Draft explanations, quiz sets, and class-ready notes." : "Summarize, simplify, and quiz your notes."}
          </Text>
          <Button title={note ? "Change Uploaded Note" : "Upload Note (PDF/TXT)"} icon="document-outline" onPress={pickNote} style={{ marginTop: 12 }} type="soft" />
        </LinearGradient>
      </View>

      <View style={{ flex: 1, padding: 16 }}>
        {note ? (
          <Card soft style={{ marginBottom: 10 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <Ionicons name="document-text-outline" size={16} color={THEME.primaryDark} />
              <Text style={{ color: THEME.text, fontWeight: "600" }}>{note.name}</Text>
            </View>
          </Card>
        ) : null}

        <FlatList
          style={{ flex: 1 }}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ gap: 8, paddingBottom: 8 }}
          renderItem={({ item }) => (
            <Card
              soft={item.role === "user"}
              style={{ alignSelf: item.role === "user" ? "flex-end" : "flex-start", maxWidth: "90%", borderRadius: 14 }}
            >
              <Text style={{ color: THEME.text }}>{item.text}</Text>
            </Card>
          )}
        />

        <Input
          icon="chatbubble-ellipses-outline"
          placeholder="Ask AI to summarize or explain..."
          value={message}
          onChangeText={setMessage}
          style={{ marginTop: 8 }}
        />
        <Button title="Send" icon="send-outline" onPress={send} disabled={!canSend} style={{ marginTop: 8 }} />
      </View>

      {historyOpen ? (
        <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 20 }}>
          <Pressable onPress={() => setHistoryOpen(false)} style={{ flex: 1, backgroundColor: "rgba(2, 6, 23, 0.38)" }} />
          <View
            style={{
              position: "absolute",
              top: 0,
              right: 0,
              bottom: 0,
              width: "82%",
              maxWidth: 320,
              backgroundColor: "#fff",
              borderLeftWidth: 1,
              borderLeftColor: THEME.border,
              paddingHorizontal: 14,
              paddingTop: insets.top + 12,
              paddingBottom: 20,
            }}
          >
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <Text style={{ color: THEME.text, fontSize: 18, fontWeight: "800" }}>History</Text>
              <TouchableOpacity onPress={() => setHistoryOpen(false)} activeOpacity={0.8}>
                <Ionicons name="close-outline" size={22} color={THEME.textSoft} />
              </TouchableOpacity>
            </View>

            <Button title="New Conversation" icon="add-outline" onPress={startNewConversation} type="soft" style={{ marginBottom: 12 }} />

            <FlatList
              data={[...sessions].sort((a, b) => b.updatedAt - a.updatedAt)}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ gap: 8, paddingBottom: 16 }}
              renderItem={({ item }) => {
                const active = item.id === activeSessionId;
                return (
                  <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={() => openSession(item)}
                    style={{
                      borderWidth: 1,
                      borderColor: active ? "#c7d2fe" : THEME.border,
                      borderRadius: 14,
                      paddingHorizontal: 12,
                      paddingVertical: 10,
                      backgroundColor: active ? "#eef2ff" : "#fff",
                    }}
                  >
                    <Text style={{ color: THEME.text, fontWeight: "700" }} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text style={{ color: THEME.textMuted, marginTop: 4, fontSize: 12 }}>
                      {new Date(item.updatedAt).toLocaleString()}
                    </Text>
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

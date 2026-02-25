import React, { useMemo } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Button from "../components/Button";
import Card from "../components/Card";
import { useAuth } from "../context/AuthContext";
import { useLMS } from "../context/LMSContext";
import { THEME } from "../theme";

function formatDueDate(daysFromNow) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function CourseCard({ title, subtitle, progress, icon, color, onPress }) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9} style={{ width: "48%" }}>
      <Card style={{ padding: 12 }}>
        <View
          style={{
            width: 30,
            height: 30,
            borderRadius: 9,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: color,
          }}
        >
          <Ionicons name={icon} size={15} color="#fff" />
        </View>
        <Text style={{ marginTop: 10, color: THEME.text, fontWeight: "700" }} numberOfLines={1}>
          {title}
        </Text>
        <View style={{ marginTop: 10, height: 5, borderRadius: 999, backgroundColor: "#e2e8f0" }}>
          <View style={{ width: `${progress}%`, height: "100%", borderRadius: 999, backgroundColor: color }} />
        </View>
        <Text style={{ marginTop: 8, color: THEME.textMuted, fontSize: 12 }}>{subtitle}</Text>
      </Card>
    </TouchableOpacity>
  );
}

function getCourseProgress(item) {
  const materialCount = item.materials?.length || 0;
  const target = Math.max(8, materialCount);
  return Math.min(100, Math.round((materialCount / target) * 100));
}

export default function DashboardScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { classes } = useLMS();

  const myClasses =
    user?.role === "lecturer"
      ? classes.filter((item) => item.lecturerId === user.id)
      : classes.filter((item) => item.joinedStudentIds.includes(user.id));

  const totalMaterials = myClasses.reduce((acc, item) => acc + item.materials.length, 0);
  const totalSubmissions =
    user?.role === "lecturer"
      ? myClasses.reduce((acc, item) => acc + item.submissions.length, 0)
      : myClasses.reduce((acc, item) => acc + item.submissions.filter((s) => s.studentId === user.id).length, 0);
  const completedUnits = myClasses.reduce((acc, item) => acc + (item.materials?.length || 0), 0);
  const totalUnits = Math.max(1, myClasses.length * 8);
  const progressPercent = Math.min(100, Math.round((completedUnits / totalUnits) * 100));
  const progressLabel =
    progressPercent >= 75 ? "Keep up the great work!" : progressPercent >= 40 ? "Steady progress, keep going." : "Let's build momentum.";

  const upcomingItems = useMemo(() => {
    if (myClasses.length === 0) return [];
    return myClasses.slice(0, 3).map((item, index) => {
      const tone = index === 0 ? "Urgent" : index === 1 ? "Soon" : "Upcoming";
      return {
        id: `upcoming-${item.id}-${index}`,
        title: user?.role === "lecturer" ? `Review: ${item.name}` : `${item.name} Assignment`,
        due: `Due ${formatDueDate((index + 1) * 3)}`,
        tone,
      };
    });
  }, [myClasses, user?.role]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: THEME.bg }} contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 24 }}>
      <View style={{ paddingHorizontal: 16 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <View>
            <Text style={{ color: THEME.text, fontSize: 30, fontWeight: "800" }}>Hi, {user?.name?.split(" ")[0]}</Text>
            <Text style={{ color: THEME.textMuted, marginTop: 2 }}>
              {user?.role === "lecturer" ? "Let's organize your classes today" : "Let's learn something new today"}
            </Text>
          </View>
          <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: "#e2e8f0", alignItems: "center", justifyContent: "center" }}>
            <Ionicons name="person-outline" size={20} color={THEME.primaryDark} />
          </View>
        </View>

        <LinearGradient colors={["#2764eb", "#2f70f5"]} style={{ borderRadius: 18, padding: 16 }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={{ color: "#bfdbfe", marginBottom: 6 }}>Overall Progress</Text>
              <Text style={{ color: "#fff", fontSize: 24, fontWeight: "800" }}>{progressLabel}</Text>
            </View>
            <View
              style={{
                width: 84,
                height: 84,
                borderRadius: 42,
                borderWidth: 5,
                borderColor: "#93c5fd",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ color: "#fff", fontSize: 24, fontWeight: "800" }}>{progressPercent}%</Text>
              <Text style={{ color: "#dbeafe", fontSize: 11 }}>Complete</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
          <View style={{ flex: 1 }}>
            <Button
              title={user?.role === "lecturer" ? "My Classes" : "Join Class"}
              icon={user?.role === "lecturer" ? "library-outline" : "enter-outline"}
              onPress={() => navigation.navigate("Classes")}
              type="soft"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Button title="Open AI" icon="sparkles-outline" onPress={() => navigation.navigate("AI")} type="soft" />
          </View>
        </View>

        <View style={{ marginTop: 20, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Text style={{ color: THEME.text, fontWeight: "800", fontSize: 19 }}>
            {user?.role === "lecturer" ? "My Classes" : "My Courses"}
          </Text>
          <TouchableOpacity activeOpacity={0.85} onPress={() => navigation.navigate("Classes")}>
            <Text style={{ color: THEME.primary, fontWeight: "700" }}>View All</Text>
          </TouchableOpacity>
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 10, marginTop: 10 }}>
          {myClasses.slice(0, 4).map((item, index) => {
            const progress = getCourseProgress(item);
            return (
              <CourseCard
                key={item.id}
                title={item.name}
                subtitle={`${progress}% done`}
                progress={progress}
                icon={index % 2 === 0 ? "book-outline" : "flask-outline"}
                color={index % 2 === 0 ? "#3b82f6" : "#a855f7"}
                onPress={() => navigation.navigate("ClassDetail", { classId: item.id })}
              />
            );
          })}
          {myClasses.length === 0 ? (
            <Card style={{ width: "100%" }}>
              <Text style={{ color: THEME.textSoft }}>
                {user?.role === "lecturer" ? "Create your first class from the Classes tab." : "Join a class with a 5-digit code from the Classes tab."}
              </Text>
            </Card>
          ) : null}
        </View>

        <View style={{ marginTop: 22, marginBottom: 10, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Text style={{ color: THEME.text, fontWeight: "800", fontSize: 19 }}>Upcoming Assignments</Text>
          <Text style={{ color: THEME.primary, fontWeight: "700" }}>See All</Text>
        </View>

        {upcomingItems.length === 0 ? (
          <Card>
            <Text style={{ color: THEME.textSoft }}>
              {user?.role === "lecturer" ? "Your class tasks will show here." : "Upcoming class work will show here."}
            </Text>
          </Card>
        ) : (
          upcomingItems.map((item) => (
            <Card key={item.id} style={{ marginBottom: 10, paddingVertical: 14 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text style={{ color: THEME.text, fontWeight: "700" }} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <View style={{ flexDirection: "row", alignItems: "center", marginTop: 6 }}>
                    <Ionicons name="time-outline" size={13} color={THEME.textMuted} />
                    <Text style={{ color: THEME.textMuted, marginLeft: 4, fontSize: 12 }}>{item.due}</Text>
                  </View>
                </View>
                <View
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                    borderRadius: 999,
                    backgroundColor:
                      item.tone === "Urgent" ? "#fee2e2" : item.tone === "Soon" ? "#fef9c3" : "#dcfce7",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "700",
                      color: item.tone === "Urgent" ? "#dc2626" : item.tone === "Soon" ? "#ca8a04" : "#16a34a",
                    }}
                  >
                    {item.tone}
                  </Text>
                </View>
              </View>
            </Card>
          ))
        )}

        <View style={{ marginTop: 2, marginBottom: 10, flexDirection: "row", gap: 10 }}>
          <Card style={{ flex: 1, paddingVertical: 12 }}>
            <Text style={{ color: THEME.textMuted, fontSize: 12 }}>Classes</Text>
            <Text style={{ color: THEME.text, fontWeight: "800", fontSize: 24, marginTop: 2 }}>{myClasses.length}</Text>
          </Card>
          <Card style={{ flex: 1, paddingVertical: 12 }}>
            <Text style={{ color: THEME.textMuted, fontSize: 12 }}>
              {user?.role === "lecturer" ? "Submissions" : "My Submissions"}
            </Text>
            <Text style={{ color: THEME.text, fontWeight: "800", fontSize: 24, marginTop: 2 }}>{totalSubmissions}</Text>
            <Text style={{ color: THEME.textMuted, fontSize: 12, marginTop: 3 }}>Materials: {totalMaterials}</Text>
          </Card>
        </View>
      </View>
    </ScrollView>
  );
}

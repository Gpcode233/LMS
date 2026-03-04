import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { generateCode } from "../utils/generateCode";

const LMSContext = createContext(null);
const CLASSES_KEY = "edubridge_classes";
const PAYMENTS_KEY = "edubridge_payments";
const MTH101_OUTLINE = [
  "Week 1: Number Systems and Sets",
  "Week 2: Algebraic Expressions and Factorization",
  "Week 3: Linear Equations and Inequalities",
  "Week 4: Quadratic Equations",
  "Week 5: Functions and Graphs",
  "Week 6: Sequences and Series",
  "Week 7: Trigonometric Ratios",
  "Week 8: Introductory Calculus Concepts",
];

function isTargetMathClass(item) {
  const name = item?.name?.toLowerCase() || "";
  const description = item?.description?.toLowerCase() || "";
  return item?.code === "87038" || name.includes("mth 101") || description.includes("elementary mathematics for freshers");
}

function withMath101Outline(item) {
  if (!isTargetMathClass(item)) return item;
  if (item.materials?.some((material) => MTH101_OUTLINE.includes(material.name))) return item;

  const createdAt = new Date().toISOString();
  const outlineMaterials = MTH101_OUTLINE.map((title, index) => ({
    id: `m-outline-${item.id || item.code}-${index + 1}`,
    name: title,
    uri: `outline://${item.code || "mth101"}/${index + 1}`,
    mimeType: "text/plain",
    uploadedBy: item.lecturerName || "Lecturer",
    uploadedAt: createdAt,
  }));

  return {
    ...item,
    materials: [...outlineMaterials, ...(item.materials || [])],
    announcements: [
      {
        id: `a-outline-${item.id || item.code}`,
        text: "Course outline for MTH 101 has been posted.",
        createdAt,
      },
      ...(item.announcements || []),
    ],
  };
}

function enrichClasses(classes) {
  const nextClasses = classes.map(withMath101Outline);
  const changed = JSON.stringify(nextClasses) !== JSON.stringify(classes);
  return { nextClasses, changed };
}

export function LMSProvider({ children }) {
  const [classes, setClasses] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [storedClasses, storedPayments] = await Promise.all([
          AsyncStorage.getItem(CLASSES_KEY),
          AsyncStorage.getItem(PAYMENTS_KEY),
        ]);

        if (storedClasses) {
          const parsedClasses = JSON.parse(storedClasses);
          const { nextClasses, changed } = enrichClasses(parsedClasses);
          setClasses(nextClasses);
          if (changed) {
            await AsyncStorage.setItem(CLASSES_KEY, JSON.stringify(nextClasses));
          }
        }
        if (storedPayments) setPayments(JSON.parse(storedPayments));
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const persistClasses = async (nextClasses) => {
    setClasses(nextClasses);
    await AsyncStorage.setItem(CLASSES_KEY, JSON.stringify(nextClasses));
  };

  const persistPayments = async (nextPayments) => {
    setPayments(nextPayments);
    await AsyncStorage.setItem(PAYMENTS_KEY, JSON.stringify(nextPayments));
  };

  const createClass = async ({ name, description, lecturer }) => {
    const code = generateCode(classes.map((item) => item.code));
    const nextClass = {
      id: `c-${Date.now()}`,
      code,
      name: name.trim(),
      description: description.trim(),
      lecturerId: lecturer.id,
      lecturerName: lecturer.name,
      joinedStudentIds: [],
      materials: [],
      submissions: [],
      announcements: [
        {
          id: `a-${Date.now()}`,
          text: "Welcome to class. Updates will appear here.",
          createdAt: new Date().toISOString(),
        },
      ],
    };

    const { nextClasses } = enrichClasses([...classes, nextClass]);
    await persistClasses(nextClasses);
    return nextClasses.find((item) => item.id === nextClass.id) || nextClass;
  };

  const joinClass = async ({ code, studentId }) => {
    const normalized = code.trim();
    const target = classes.find((item) => item.code === normalized);
    if (!target) throw new Error("Class code not found");

    if (target.joinedStudentIds.includes(studentId)) return target;

    const nextClasses = classes.map((item) => {
      if (item.id !== target.id) return item;
      return { ...item, joinedStudentIds: [...item.joinedStudentIds, studentId] };
    });

    await persistClasses(nextClasses);
    return nextClasses.find((item) => item.id === target.id);
  };

  const addMaterial = async ({ classId, file, user }) => {
    const nextClasses = classes.map((item) => {
      if (item.id !== classId) return item;
      return {
        ...item,
        materials: [
          {
            id: `m-${Date.now()}`,
            name: file.name,
            uri: file.uri,
            mimeType: file.mimeType || "unknown",
            uploadedBy: user.name,
            uploadedAt: new Date().toISOString(),
          },
          ...item.materials,
        ],
      };
    });

    await persistClasses(nextClasses);
  };

  const submitAssignment = async ({ classId, file, student }) => {
    const nextClasses = classes.map((item) => {
      if (item.id !== classId) return item;
      return {
        ...item,
        submissions: [
          {
            id: `s-${Date.now()}`,
            classId,
            studentId: student.id,
            studentName: student.name,
            name: file.name,
            uri: file.uri,
            mimeType: file.mimeType || "unknown",
            submittedAt: new Date().toISOString(),
          },
          ...item.submissions,
        ],
      };
    });

    await persistClasses(nextClasses);
  };

  const makePayment = async ({ userId, userName, amount, purpose, method, reference, status = "successful" }) => {
    const payment = {
      id: `p-${Date.now()}`,
      userId,
      userName,
      amount,
      purpose,
      method,
      status,
      createdAt: new Date().toISOString(),
      reference: reference || `EDU-${Math.floor(100000 + Math.random() * 900000)}`,
    };

    const nextPayments = [payment, ...payments];
    await persistPayments(nextPayments);
    return payment;
  };

  const value = useMemo(
    () => ({
      loading,
      classes,
      payments,
      createClass,
      joinClass,
      addMaterial,
      submitAssignment,
      makePayment,
    }),
    [loading, classes, payments]
  );

  return <LMSContext.Provider value={value}>{children}</LMSContext.Provider>;
}

export function useLMS() {
  const context = useContext(LMSContext);
  if (!context) {
    throw new Error("useLMS must be used within LMSProvider");
  }
  return context;
}

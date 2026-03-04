import React, { useMemo, useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { usePaystack } from "react-native-paystack-webview";
import Input from "../components/Input";
import Card from "../components/Card";
import Button from "../components/Button";
import { useAuth } from "../context/AuthContext";
import { useLMS } from "../context/LMSContext";
import { THEME } from "../theme";
import { ENV } from "../config/env";

const FEE_PURPOSES = ["Tuition Fee", "Lab Fee", "Library Fee", "Hostel Fee"];
const METHODS = ["Card", "Bank Transfer", "USSD"];

export default function PaymentsScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { payments, makePayment } = useLMS();
  const { popup } = usePaystack();
  const [amount, setAmount] = useState("");
  const [purpose, setPurpose] = useState(FEE_PURPOSES[0]);
  const [method, setMethod] = useState(METHODS[0]);
  const [loading, setLoading] = useState(false);

  const myPayments = useMemo(() => payments.filter((item) => item.userId === user.id), [payments, user.id]);
  const paidTotal = myPayments.reduce((acc, item) => acc + item.amount, 0);
  const outstanding = Math.max(0, 150000 - paidTotal);

  const payNow = async () => {
    const parsed = Number(amount);
    if (!parsed || parsed <= 0) {
      Alert.alert("Invalid amount", "Enter a valid amount.");
      return;
    }

    if (!ENV.PAYSTACK_PUBLIC_KEY) {
      Alert.alert("Paystack key missing", "Set EXPO_PUBLIC_PAYSTACK_PUBLIC_KEY to use test checkout.");
      return;
    }

    if (!user?.email) {
      Alert.alert("Email missing", "A valid user email is required for Paystack checkout.");
      return;
    }

    const reference = `EDU-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;

    try {
      setLoading(true);
      popup.checkout({
        email: user.email,
        amount: parsed,
        reference,
        metadata: {
          custom_fields: [
            { display_name: "Purpose", variable_name: "purpose", value: purpose },
            { display_name: "Method", variable_name: "method", value: method },
          ],
        },
        onSuccess: async (res) => {
          const resolvedReference = res?.reference || res?.transactionRef || reference;
          try {
            await makePayment({
              userId: user.id,
              userName: user.name,
              amount: parsed,
              purpose,
              method: `Paystack - ${method}`,
              reference: resolvedReference,
            });
            setAmount("");
            Alert.alert("Payment successful", `Reference: ${resolvedReference}`);
          } finally {
            setLoading(false);
          }
        },
        onCancel: () => {
          setLoading(false);
          Alert.alert("Payment cancelled", "You cancelled the transaction.");
        },
        onError: (error) => {
          setLoading(false);
          Alert.alert("Payment failed", error?.message || "An error occurred while opening Paystack.");
        },
      });
    } catch (error) {
      setLoading(false);
      Alert.alert("Payment failed", error?.message || "Could not start Paystack checkout.");
    }
  };

  const renderPaystackHint = !ENV.PAYSTACK_PUBLIC_KEY ? (
    <Card soft style={{ marginBottom: 12 }}>
      <Text style={{ color: THEME.warning, fontWeight: "600" }}>
        Paystack setup pending: add EXPO_PUBLIC_PAYSTACK_PUBLIC_KEY to run test payments.
      </Text>
    </Card>
  ) : null;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: THEME.bg }} contentContainerStyle={{ padding: 16, paddingTop: insets.top + 8, paddingBottom: 26 }}>
      <Text style={{ color: THEME.text, fontWeight: "800", fontSize: 28, marginBottom: 12 }}>Payments</Text>

      {renderPaystackHint}

      <Card style={{ marginBottom: 12 }}>
        <Text style={{ color: THEME.textMuted, marginBottom: 6 }}>Student Wallet</Text>
        <Text style={{ fontSize: 26, fontWeight: "800", color: THEME.text }}>N{outstanding.toLocaleString()}</Text>
        <Text style={{ color: THEME.textSoft, marginTop: 4 }}>Estimated outstanding fees</Text>
      </Card>

      <Card style={{ marginBottom: 12 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 }}>
          <Ionicons name="card-outline" size={18} color={THEME.primary} />
          <Text style={{ fontWeight: "800", fontSize: 17, color: THEME.text }}>Pay School Fees</Text>
        </View>

        <Text style={{ color: THEME.textSoft, marginBottom: 8 }}>Purpose</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
          {FEE_PURPOSES.map((item) => (
            <View key={`purpose-${item}`}>{chip(item, item === purpose, () => setPurpose(item))}</View>
          ))}
        </View>

        <Input
          icon="cash-outline"
          keyboardType="number-pad"
          placeholder="Amount"
          value={amount}
          onChangeText={setAmount}
        />

        <Text style={{ color: THEME.textSoft, marginTop: 12, marginBottom: 8 }}>Payment Method</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {METHODS.map((item) => (
            <View key={`method-${item}`}>{chip(item, item === method, () => setMethod(item))}</View>
          ))}
        </View>

        <Button title="Pay Now" icon="shield-checkmark-outline" onPress={payNow} loading={loading} style={{ marginTop: 14 }} />
      </Card>

      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <Text style={{ fontWeight: "800", fontSize: 17, color: THEME.text }}>Payment History</Text>
        <Text style={{ color: THEME.textMuted }}>{myPayments.length}</Text>
      </View>

      {myPayments.length === 0 ? (
        <Card>
          <Text style={{ color: THEME.textSoft }}>No payment records yet.</Text>
        </Card>
      ) : (
        myPayments.map((item, index) => (
          <Card key={item.id || `${item.reference || "payment"}-${index}`} style={{ marginBottom: 8 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 4 }}>
              <Text style={{ color: THEME.text, fontWeight: "700" }}>{item.purpose}</Text>
              <Text style={{ color: THEME.success, fontWeight: "800" }}>N{item.amount.toLocaleString()}</Text>
            </View>
            <Text style={{ color: THEME.textMuted }}>{item.method} | {item.reference}</Text>
          </Card>
        ))
      )}
    </ScrollView>
  );
}

const chip = (value, active, onPress) => (
    <Text
      onPress={onPress}
      style={{
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: active ? "#c7d2fe" : THEME.border,
        backgroundColor: active ? "#e0e7ff" : "#fff",
        color: active ? THEME.primaryDark : THEME.textSoft,
        fontWeight: active ? "700" : "500",
      }}
    >
      {value}
    </Text>
  );

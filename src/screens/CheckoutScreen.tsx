import React, { useState, useRef, useEffect } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, ActivityIndicator, StatusBar, Image,
  Animated, Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";
import { COLORS, SHADOW, formatPrice } from "../theme";

const { width } = Dimensions.get("window");

// Payment methods with real image logos
const PAYMENT_METHODS = [
  {
    id: "orange_money",
    label: "Orange Money",
    hint: "Dial *144# to check balance",
    color: "#FF6600",
    bgColor: "#FFF3EC",
    borderColor: "#FF6600",
    logo: require("../../assets/images/orangemoney.png"),
  },
  {
    id: "africell_money",
    label: "Afrimoney",
    hint: "Dial *559# to check balance",
    color: "#9B1F8E",
    bgColor: "#FDF0FD",
    borderColor: "#9B1F8E",
    logo: require("../../assets/images/afrimoni.jpg"),
  },
  {
    id: "card",
    label: "Debit / Credit Card",
    hint: "Visa & Mastercard accepted",
    color: "#3498DB",
    bgColor: "#EBF5FB",
    borderColor: "#3498DB",
    logo: null,
    icon: "💳",
  },
];

// Animated step indicator
const StepDot = ({ index, currentStep }: { index: number; currentStep: number }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const isDone = currentStep > index + 1;
  const isActive = currentStep === index + 1;

  useEffect(() => {
    if (isActive) {
      Animated.sequence([
        Animated.spring(scaleAnim, { toValue: 1.2, useNativeDriver: true, tension: 300, friction: 5 }),
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 300, friction: 5 }),
      ]).start();
    }
  }, [isActive]);

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <LinearGradient
        colors={
          isDone
            ? ["#27AE60", "#1B7A3E"]
            : isActive
            ? [COLORS.gold, COLORS.goldDark]
            : ["rgba(255,255,255,0.1)", "rgba(255,255,255,0.05)"]
        }
        style={[s.stepCircle, isActive && s.stepActive]}
      >
        {isDone ? (
          <Text style={s.stepCheck}>✓</Text>
        ) : (
          <Text style={[s.stepNum, isActive && s.stepNumActive]}>{index + 1}</Text>
        )}
      </LinearGradient>
    </Animated.View>
  );
};

// Animated payment card
const PaymentCard = ({
  method,
  selected,
  onPress,
}: {
  method: typeof PAYMENT_METHODS[0];
  selected: boolean;
  onPress: () => void;
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (selected) {
      Animated.parallel([
        Animated.spring(scaleAnim, { toValue: 1.02, useNativeDriver: true, tension: 200, friction: 8 }),
        Animated.timing(glowAnim, { toValue: 1, duration: 250, useNativeDriver: false }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 200, friction: 8 }),
        Animated.timing(glowAnim, { toValue: 0, duration: 200, useNativeDriver: false }),
      ]).start();
    }
  }, [selected]);

  const borderColor = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["transparent", method.borderColor],
  });

  return (
    <Animated.View
      style={[
        s.payCardWrap,
        { transform: [{ scale: scaleAnim }] },
      ]}
    >
      <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
        <Animated.View
          style={[
            s.payCard,
            { borderColor, backgroundColor: selected ? method.bgColor : "#F5F8F6" },
          ]}
        >
          {/* Logo or Icon */}
          <View style={[s.payLogoBox, { backgroundColor: selected ? "#FFF" : "#ECEDEC" }]}>
            {method.logo ? (
              <Image
                source={method.logo}
                style={s.payLogo}
                resizeMode="contain"
              />
            ) : (
              <Text style={{ fontSize: 26 }}>{method.icon}</Text>
            )}
          </View>

          {/* Label + Hint */}
          <View style={s.payInfo}>
            <Text style={[s.payLabel, selected && { color: method.color, fontWeight: "900" }]}>
              {method.label}
            </Text>
            <Text style={s.payHint}>{method.hint}</Text>
          </View>

          {/* Radio */}
          <View style={[s.radio, selected && { borderColor: method.color }]}>
            {selected && (
              <View style={[s.radioDot, { backgroundColor: method.color }]} />
            )}
          </View>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default function CheckoutScreen() {
  const navigation = useNavigation<any>();
  const { cart, cartTotal, clearCart } = useCart();
  const { user, profile } = useAuth();

  const [address, setAddress] = useState(profile?.address || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [method, setMethod] = useState("orange_money");
  const [mobileNum, setMobileNum] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);

  // Animations
  const slideAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const headerAnim = useRef(new Animated.Value(-60)).current;
  const headerFade = useRef(new Animated.Value(0)).current;

  const total = cartTotal + 5000;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(headerAnim, { toValue: 0, tension: 60, friction: 9, useNativeDriver: true }),
      Animated.timing(headerFade, { toValue: 1, duration: 500, useNativeDriver: true }),
    ]).start();
  }, []);

  const animateStep = (nextStep: number) => {
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: nextStep > step ? -30 : 30, duration: 0, useNativeDriver: true }),
    ]).start(() => {
      setStep(nextStep);
      slideAnim.setValue(nextStep > step ? 30 : -30);
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, tension: 80, friction: 10, useNativeDriver: true }),
      ]).start();
    });
  };

  const handleOrder = async () => {
    if (!address || !phone) {
      Alert.alert("Missing info", "Please fill delivery details.");
      return;
    }
    if (method !== "card" && !mobileNum) {
      Alert.alert("Missing info", "Enter your mobile money number.");
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 2200));
    await supabase.from("orders").insert([
      {
        user_id: user.id,
        items: JSON.stringify(cart),
        total,
        address,
        phone,
        payment_method: method,
        status: "confirmed",
      },
    ]);
    setLoading(false);
    clearCart();
    Alert.alert(
      "Order Confirmed! 🎉",
      `Your order of ${formatPrice(total)} has been placed!\n\nYou'll receive a confirmation shortly.`,
      [
        { text: "View Orders", onPress: () => navigation.navigate("OrderHistory") },
        { text: "Home", onPress: () => navigation.navigate("Home") },
      ]
    );
  };

  const stepLabels = ["Delivery", "Payment", "Review"];
  const selectedMethod = PAYMENT_METHODS.find((m) => m.id === method)!;

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <LinearGradient colors={["#040E08", "#071C0F", "#0A2E1A"]} style={s.topBg} />

      {/* HEADER */}
      <Animated.View
        style={[s.header, { transform: [{ translateY: headerAnim }], opacity: headerFade }]}
      >
        <TouchableOpacity
          style={s.backBtn}
          onPress={() => (step > 1 ? animateStep(step - 1) : navigation.goBack())}
        >
          <Text style={s.backText}>‹</Text>
        </TouchableOpacity>
        <Text style={s.headerTitle}>Checkout</Text>
        <View style={{ width: 44 }} />
      </Animated.View>

      {/* STEP INDICATOR */}
      <View style={s.stepsRow}>
        {stepLabels.map((label, i) => (
          <React.Fragment key={i}>
            <View style={s.stepItem}>
              <StepDot index={i} currentStep={step} />
              <Text style={[s.stepLabel, step >= i + 1 && s.stepLabelActive]}>{label}</Text>
            </View>
            {i < 2 && (
              <View style={[s.stepLine, step > i + 1 && s.stepLineDone]}>
                {step > i + 1 && (
                  <LinearGradient
                    colors={["#27AE60", "#1B7A3E"]}
                    style={StyleSheet.absoluteFill}
                    start={{ x: 0, y: 0.5 }}
                    end={{ x: 1, y: 0.5 }}
                  />
                )}
              </View>
            )}
          </React.Fragment>
        ))}
      </View>

      {/* BODY */}
      <Animated.View
        style={[s.bodyWrap, { opacity: fadeAnim, transform: [{ translateX: slideAnim }] }]}
      >
        <ScrollView
          style={s.body}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* STEP 1 — DELIVERY */}
          {step === 1 && (
            <View>
              <View style={s.sectionHeader}>
                <LinearGradient colors={["#1B7A3E22", "#1B7A3E00"]} style={s.sectionIconBg}>
                  <Text style={s.sectionIconText}>📍</Text>
                </LinearGradient>
                <Text style={s.sectionTitle}>Delivery Details</Text>
              </View>

              <Text style={s.label}>Full Name</Text>
              <View style={[s.inputBox, s.inputDisabled]}>
                <Text style={s.inputText}>{profile?.full_name || "—"}</Text>
              </View>

              <Text style={s.label}>Delivery Address *</Text>
              <View style={[s.inputBox, { height: 90 }]}>
                <TextInput
                  style={[s.input, { textAlignVertical: "top", paddingTop: 14, height: 90 }]}
                  placeholder="e.g. 15 Wilberforce Street, Freetown"
                  placeholderTextColor="#A8C0B0"
                  value={address}
                  onChangeText={setAddress}
                  multiline
                />
              </View>

              <Text style={s.label}>Phone Number *</Text>
              <View style={s.inputBox}>
                <TextInput
                  style={s.input}
                  placeholder="+232 XX XXX XXX"
                  placeholderTextColor="#A8C0B0"
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                />
              </View>

              <TouchableOpacity style={s.nextWrap} onPress={() => animateStep(2)}>
                <LinearGradient colors={[COLORS.gold, COLORS.goldDark]} style={s.nextBtn}>
                  <Text style={s.nextText}>Next: Payment →</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )}

          {/* STEP 2 — PAYMENT */}
          {step === 2 && (
            <View>
              <View style={s.sectionHeader}>
                <LinearGradient colors={["#3498DB22", "#3498DB00"]} style={s.sectionIconBg}>
                  <Text style={s.sectionIconText}>💳</Text>
                </LinearGradient>
                <Text style={s.sectionTitle}>Payment Method</Text>
              </View>

              {PAYMENT_METHODS.map((m) => (
                <PaymentCard
                  key={m.id}
                  method={m}
                  selected={method === m.id}
                  onPress={() => setMethod(m.id)}
                />
              ))}

              {method !== "card" && (
                <>
                  <Text style={s.label}>Mobile Money Number *</Text>
                  <View style={[s.inputBox, { borderWidth: 1.5, borderColor: selectedMethod.borderColor + "55" }]}>
                    <TextInput
                      style={s.input}
                      placeholder="Enter registered number"
                      placeholderTextColor="#A8C0B0"
                      value={mobileNum}
                      onChangeText={setMobileNum}
                      keyboardType="phone-pad"
                    />
                  </View>

                  {/* Payment prompt info box */}
                  <View style={[s.promptBox, { backgroundColor: selectedMethod.bgColor, borderColor: selectedMethod.borderColor + "33" }]}>
                    <View style={s.promptLogoWrap}>
                      <Image
                        source={selectedMethod.logo}
                        style={s.promptLogo}
                        resizeMode="contain"
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[s.promptTitle, { color: selectedMethod.color }]}>
                        {selectedMethod.label} Payment
                      </Text>
                      <Text style={s.promptText}>
                        A payment prompt of{" "}
                        <Text style={{ fontWeight: "900", color: selectedMethod.color }}>
                          {formatPrice(total)}
                        </Text>{" "}
                        will be sent to your phone. Enter your PIN to confirm.
                      </Text>
                    </View>
                  </View>
                </>
              )}

              <TouchableOpacity style={s.nextWrap} onPress={() => animateStep(3)}>
                <LinearGradient colors={[COLORS.gold, COLORS.goldDark]} style={s.nextBtn}>
                  <Text style={s.nextText}>Next: Review →</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )}

          {/* STEP 3 — REVIEW */}
          {step === 3 && (
            <View>
              <View style={s.sectionHeader}>
                <LinearGradient colors={["#F5C54222", "#F5C54200"]} style={s.sectionIconBg}>
                  <Text style={s.sectionIconText}>📋</Text>
                </LinearGradient>
                <Text style={s.sectionTitle}>Order Review</Text>
              </View>

              <View style={s.reviewCard}>
                {cart.map((item: any) => (
                  <View key={item.id} style={s.reviewItem}>
                    <Text style={s.reviewItemName} numberOfLines={1}>
                      {item.name} ×{item.quantity}
                    </Text>
                    <Text style={s.reviewItemPrice}>
                      {formatPrice(parseFloat(item.price) * item.quantity)}
                    </Text>
                  </View>
                ))}
                <View style={s.reviewDivider} />
                <View style={s.reviewItem}>
                  <Text style={s.reviewLabel}>Delivery</Text>
                  <Text style={s.reviewItemPrice}>NLE 5,000</Text>
                </View>
                <View style={[s.reviewItem, { marginTop: 6 }]}>
                  <Text style={[s.reviewLabel, { color: COLORS.gold, fontSize: 16 }]}>TOTAL</Text>
                  <Text style={[s.reviewItemPrice, { color: COLORS.gold, fontSize: 18 }]}>
                    {formatPrice(total)}
                  </Text>
                </View>
              </View>

              {/* Summary info */}
              <View style={s.summaryInfo}>
                {[
                  { icon: "📍", val: address },
                  { icon: "📞", val: phone },
                ].map((row, i) => (
                  <View key={i} style={s.summaryInfoRow}>
                    <Text style={s.summaryInfoIcon}>{row.icon}</Text>
                    <Text style={s.summaryInfoText} numberOfLines={1}>{row.val}</Text>
                  </View>
                ))}

                {/* Payment method with logo */}
                <View style={s.summaryInfoRow}>
                  <View style={s.summaryPayLogo}>
                    {selectedMethod.logo ? (
                      <Image
                        source={selectedMethod.logo}
                        style={s.summaryPayLogoImg}
                        resizeMode="contain"
                      />
                    ) : (
                      <Text style={{ fontSize: 14 }}>💳</Text>
                    )}
                  </View>
                  <Text style={[s.summaryInfoText, { color: selectedMethod.color, fontWeight: "700" }]}>
                    {selectedMethod.label}
                  </Text>
                </View>
              </View>

              <TouchableOpacity style={s.confirmWrap} onPress={handleOrder} disabled={loading}>
                <LinearGradient
                  colors={[COLORS.gold, "#E8B830", COLORS.goldDark]}
                  style={s.confirmBtn}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  {loading ? (
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                      <ActivityIndicator color={COLORS.textPrimary} />
                      <Text style={s.confirmText}>Processing Payment…</Text>
                    </View>
                  ) : (
                    <Text style={s.confirmText}>Confirm & Pay {formatPrice(total)}</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )}

          <View style={{ height: 60 }} />
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.offWhite },
  topBg: { position: "absolute", top: 0, left: 0, right: 0, height: 220 },

  header: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingTop: 56, paddingHorizontal: 20, paddingBottom: 16,
  },
  backBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.1)", justifyContent: "center", alignItems: "center",
  },
  backText: { color: COLORS.gold, fontSize: 30, marginTop: -3 },
  headerTitle: { color: COLORS.gold, fontWeight: "900", fontSize: 18 },

  stepsRow: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    paddingBottom: 20, paddingHorizontal: 24,
  },
  stepItem: { alignItems: "center", width: 70 },
  stepCircle: {
    width: 36, height: 36, borderRadius: 18,
    justifyContent: "center", alignItems: "center", marginBottom: 5,
  },
  stepActive: { ...SHADOW.gold },
  stepCheck: { color: "#fff", fontWeight: "900", fontSize: 14 },
  stepNum: { color: "rgba(255,255,255,0.5)", fontWeight: "700" },
  stepNumActive: { color: COLORS.textPrimary },
  stepLabel: { color: "rgba(255,255,255,0.4)", fontSize: 11, fontWeight: "600" },
  stepLabelActive: { color: COLORS.textLight },
  stepLine: {
    flex: 1, height: 2, backgroundColor: "rgba(255,255,255,0.1)",
    marginTop: -16, overflow: "hidden", borderRadius: 1,
  },
  stepLineDone: {},

  bodyWrap: { flex: 1 },
  body: {
    flex: 1, backgroundColor: COLORS.white,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 24,
  },

  sectionHeader: { flexDirection: "row", alignItems: "center", marginBottom: 20, gap: 12 },
  sectionIconBg: {
    width: 44, height: 44, borderRadius: 14,
    justifyContent: "center", alignItems: "center",
  },
  sectionIconText: { fontSize: 22 },
  sectionTitle: { fontSize: 20, fontWeight: "900", color: COLORS.textPrimary },

  label: { color: COLORS.textSecondary, fontSize: 13, fontWeight: "700", marginBottom: 8, marginTop: 14 },
  inputBox: { backgroundColor: "#F2F7F4", borderRadius: 16, paddingHorizontal: 16, borderWidth: 1.5, borderColor: "transparent" },
  inputDisabled: { justifyContent: "center", height: 52 },
  inputText: { fontSize: 15, color: COLORS.textPrimary, fontWeight: "600" },
  input: { height: 52, fontSize: 15, color: COLORS.textPrimary },

  nextWrap: { borderRadius: 30, overflow: "hidden", marginTop: 24, marginBottom: 8, ...SHADOW.gold },
  nextBtn: { padding: 18, alignItems: "center" },
  nextText: { color: COLORS.textPrimary, fontWeight: "900", fontSize: 16 },

  // Payment cards
  payCardWrap: { marginBottom: 12 },
  payCard: {
    flexDirection: "row", alignItems: "center",
    borderRadius: 18, padding: 16,
    borderWidth: 2, borderColor: "transparent",
    ...SHADOW.sm,
  },
  payLogoBox: {
    width: 56, height: 56, borderRadius: 14,
    justifyContent: "center", alignItems: "center",
    marginRight: 14, overflow: "hidden",
  },
  payLogo: { width: 48, height: 48 },
  payInfo: { flex: 1 },
  payLabel: { fontSize: 15, fontWeight: "700", color: COLORS.textSecondary },
  payHint: { fontSize: 12, color: COLORS.textMuted, marginTop: 3 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: "#CCC", justifyContent: "center", alignItems: "center" },
  radioDot: { width: 10, height: 10, borderRadius: 5 },

  // Payment prompt info box
  promptBox: {
    flexDirection: "row", alignItems: "flex-start",
    borderRadius: 16, padding: 14, marginTop: 12,
    borderWidth: 1, gap: 12,
  },
  promptLogoWrap: {
    width: 44, height: 44, borderRadius: 10,
    backgroundColor: "#FFF", overflow: "hidden",
    justifyContent: "center", alignItems: "center",
  },
  promptLogo: { width: 40, height: 40 },
  promptTitle: { fontSize: 13, fontWeight: "900", marginBottom: 4 },
  promptText: { color: "#555", fontSize: 13, lineHeight: 19 },

  // Review
  reviewCard: { backgroundColor: COLORS.mist, borderRadius: 18, padding: 18, marginBottom: 16 },
  reviewItem: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  reviewItemName: { color: COLORS.textSecondary, fontSize: 14, flex: 1, marginRight: 8 },
  reviewItemPrice: { color: COLORS.textPrimary, fontWeight: "800", fontSize: 14 },
  reviewDivider: { height: 1, backgroundColor: "rgba(0,0,0,0.07)", marginVertical: 10 },
  reviewLabel: { color: COLORS.textSecondary, fontSize: 14, fontWeight: "700" },

  summaryInfo: { backgroundColor: "#F2F7F4", borderRadius: 16, padding: 16, marginBottom: 20, gap: 10 },
  summaryInfoRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  summaryInfoIcon: { fontSize: 16 },
  summaryInfoText: { color: COLORS.textSecondary, fontSize: 14, flex: 1 },
  summaryPayLogo: {
    width: 28, height: 28, borderRadius: 7,
    backgroundColor: "#FFF", overflow: "hidden",
    justifyContent: "center", alignItems: "center",
    borderWidth: 1, borderColor: "#EEE",
  },
  summaryPayLogoImg: { width: 24, height: 24 },

  confirmWrap: { borderRadius: 30, overflow: "hidden", ...SHADOW.gold },
  confirmBtn: { padding: 20, alignItems: "center" },
  confirmText: { color: COLORS.textPrimary, fontWeight: "900", fontSize: 16 },
});

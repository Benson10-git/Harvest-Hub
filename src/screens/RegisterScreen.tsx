import React, { useState, useRef, useEffect } from "react";
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  Image, ScrollView, ActivityIndicator, Alert, Animated, Dimensions, StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { supabase } from "../lib/supabase";
import { COLORS, SHADOW } from "../theme";

const { width } = Dimensions.get("window");
type Role = "buyer" | "farmer";

export default function RegisterScreen() {
  const navigation = useNavigation<any>();
  const [fullName, setFullName]               = useState("");
  const [email, setEmail]                     = useState("");
  const [phone, setPhone]                     = useState("");
  const [role, setRole]                       = useState<Role>("buyer");
  const [password, setPassword]               = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading]                 = useState(false);
  const [focused, setFocused]                 = useState<string | null>(null);
  const [showPass, setShowPass]               = useState(false);
  const [showConfirm, setShowConfirm]         = useState(false);

  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const roleAnim  = useRef(new Animated.Value(0)).current;
  const successAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 70, friction: 10, useNativeDriver: true }),
    ]).start();
  }, []);

  const selectRole = (r: Role) => {
    setRole(r);
    Animated.spring(roleAnim, {
      toValue: r === "buyer" ? 0 : 1,
      tension: 80, friction: 10, useNativeDriver: false,
    }).start();
  };

  const saveProfile = async (userId: string) => {
    await supabase.from("profiles").upsert({
      id: userId,
      full_name: fullName.trim(),
      phone: phone.trim(),
      role,
      email: email.trim().toLowerCase(),
    });
  };

  const handleRegister = async () => {
    // ── Validation ──
    if (!fullName.trim() || !email.trim() || !password || !phone.trim()) {
      Alert.alert("Missing Fields", "Please fill in all required fields."); return;
    }
    if (!email.includes("@") || !email.includes(".")) {
      Alert.alert("Invalid Email", "Please enter a valid email address."); return;
    }
    if (password.length < 6) {
      Alert.alert("Weak Password", "Password must be at least 6 characters."); return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Password Mismatch", "Your passwords do not match."); return;
    }

    setLoading(true);

    try {
      // ── Attempt sign up ──
      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: { full_name: fullName.trim(), phone: phone.trim(), role },
          emailRedirectTo: undefined,
        },
      });

      // ── Handle errors ──
      if (error) {
        const msg = error.message?.toLowerCase() || "";

        // Rate limit — Supabase free tier email limit hit
        if (msg.includes("rate limit") || msg.includes("email rate") || msg.includes("over_email_send_rate_limit")) {
          // Try signing in — Supabase may have created the account despite the error
          const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
            email: email.trim().toLowerCase(),
            password,
          });
          if (!loginError && loginData?.session) {
            // Signed in successfully — save profile and let AuthContext navigate
            await saveProfile(loginData.user.id);
            setLoading(false);
            return; // AuthContext onAuthStateChange will switch to Home automatically
          }
          setLoading(false);
          Alert.alert(
            "⚠️ Email Limit Reached",
            "Supabase is blocking sign-ups temporarily.\n\nQuick fix (30 seconds):\n\n1. Open Supabase Dashboard\n2. Go to Authentication → Settings\n3. Turn OFF \"Enable email confirmations\"\n4. Try again ✅"
          );
          return;
        }

        // User already exists
        if (msg.includes("already registered") || msg.includes("already exists") || msg.includes("user already")) {
          // Try signing them in directly
          const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
            email: email.trim().toLowerCase(),
            password,
          });
          if (!loginError && loginData?.session) {
            await saveProfile(loginData.user.id);
            setLoading(false);
            return; // AuthContext will switch to Home
          }
          setLoading(false);
          Alert.alert(
            "Account Already Exists",
            "This email is already registered. Please sign in with your password.",
            [{ text: "Go to Sign In", onPress: () => navigation.goBack() }]
          );
          return;
        }

        setLoading(false);
        Alert.alert("Registration Failed", error.message);
        return;
      }

      // ── Success: user created ──
      if (data?.user) {
        await saveProfile(data.user.id);

        if (data.session) {
          // Session active — AuthContext will detect this and navigate to Home automatically
          // DO NOT navigate manually here — the navigator will crash if we try to go to "Login"
          setLoading(false);
          return;
        }

        // No session means email confirmation is required
        setLoading(false);
        Alert.alert(
          "Confirm Your Email ✉️",
          "A confirmation link has been sent to:\n\n" + email.trim() + "\n\nPlease check your inbox and click the link to activate your account, then come back and sign in.\n\nTip: Disable 'Email confirmations' in Supabase to skip this step.",
          [{ text: "OK", onPress: () => navigation.goBack() }]
        );
        return;
      }

      setLoading(false);
      Alert.alert("Error", "Something went wrong. Please try again.");

    } catch (e: any) {
      setLoading(false);
      Alert.alert("Error", e?.message || "Network error. Please check your connection.");
    }
  };

  const indicatorLeft = roleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [4, (width - 52) / 2],
  });

  const fields = [
    { key: "name",  label: "Full Name",     icon: "👤", val: fullName, set: setFullName, placeholder: "e.g. Mamie Fofanah",  kb: "default"       },
    { key: "email", label: "Email Address", icon: "✉️",  val: email,    set: setEmail,    placeholder: "your@email.com",      kb: "email-address" },
    { key: "phone", label: "Phone Number",  icon: "📞", val: phone,    set: setPhone,    placeholder: "+232 XX XXX XXX",     kb: "phone-pad"     },
  ];

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <LinearGradient colors={["#040E08", "#071C0F", "#0A2E1A"]} style={s.bg}>

        {/* HEADER */}
        <View style={s.header}>
          <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
            <Text style={s.backArrow}>‹</Text>
          </TouchableOpacity>
          <View style={s.logoCircle}>
            <Image source={require("../../assets/images/logo.png")} style={s.logoImg} />
          </View>
          <View style={{ width: 44 }} />
        </View>

        <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }], paddingHorizontal: 26, paddingBottom: 12 }}>
          <Text style={s.heading}>Create Account ✨</Text>
          <Text style={s.sub}>Join Sierra Leone's farmer marketplace</Text>
        </Animated.View>

        {/* FORM CARD */}
        <Animated.View style={[s.card, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

            {/* ROLE SELECTOR */}
            <Text style={s.roleHeading}>I am a...</Text>
            <View style={s.roleContainer}>
              <Animated.View style={[s.rolePill, { left: indicatorLeft, width: (width - 52) / 2 - 4 }]} />
              <TouchableOpacity style={s.roleBtn} onPress={() => selectRole("buyer")} activeOpacity={0.8}>
                <Text style={s.roleEmoji}>🛒</Text>
                <Text style={[s.roleName, role === "buyer" && s.roleNameActive]}>Buyer</Text>
                <Text style={[s.roleHint, role === "buyer" && s.roleHintActive]}>Browse & buy</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.roleBtn} onPress={() => selectRole("farmer")} activeOpacity={0.8}>
                <Text style={s.roleEmoji}>🌾</Text>
                <Text style={[s.roleName, role === "farmer" && s.roleNameActive]}>Farmer</Text>
                <Text style={[s.roleHint, role === "farmer" && s.roleHintActive]}>Sell produce</Text>
              </TouchableOpacity>
            </View>

            {/* TEXT FIELDS */}
            {fields.map((f) => (
              <View key={f.key} style={s.fieldWrap}>
                <Text style={s.fieldLabel}>{f.label}</Text>
                <View style={[s.inputBox, focused === f.key && s.inputFocused]}>
                  <Text style={s.inputIcon}>{f.icon}</Text>
                  <TextInput
                    style={s.input}
                    placeholder={f.placeholder}
                    placeholderTextColor="#A8C0B0"
                    value={f.val}
                    onChangeText={f.set}
                    keyboardType={f.kb as any}
                    autoCapitalize={f.key === "email" ? "none" : "words"}
                    onFocus={() => setFocused(f.key)}
                    onBlur={() => setFocused(null)}
                  />
                </View>
              </View>
            ))}

            {/* PASSWORD FIELDS */}
            {[
              { key: "pass",    label: "Password",         show: showPass,    toggle: () => setShowPass(p => !p),    val: password,        set: setPassword },
              { key: "confirm", label: "Confirm Password", show: showConfirm, toggle: () => setShowConfirm(p => !p), val: confirmPassword, set: setConfirmPassword },
            ].map((f) => (
              <View key={f.key} style={s.fieldWrap}>
                <Text style={s.fieldLabel}>{f.label}</Text>
                <View style={[s.inputBox, focused === f.key && s.inputFocused]}>
                  <Text style={s.inputIcon}>🔒</Text>
                  <TextInput
                    style={[s.input, { flex: 1 }]}
                    placeholder="Min 6 characters"
                    placeholderTextColor="#A8C0B0"
                    secureTextEntry={!f.show}
                    value={f.val}
                    onChangeText={f.set}
                    autoCapitalize="none"
                    onFocus={() => setFocused(f.key)}
                    onBlur={() => setFocused(null)}
                  />
                  <TouchableOpacity onPress={f.toggle} style={s.eyeBtn}>
                    <Text style={s.eyeIcon}>{f.show ? "🙈" : "👁️"}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}

            {/* Supabase tip box */}
            <View style={s.tipBox}>
              <Text style={s.tipTitle}>💡 First-time setup tip</Text>
              <Text style={s.tipText}>
                In your Supabase Dashboard → Authentication → Settings, turn <Text style={s.tipBold}>OFF</Text> "Enable email confirmations" so users are logged in instantly after registering.
              </Text>
            </View>

            {/* REGISTER BUTTON */}
            <TouchableOpacity onPress={handleRegister} disabled={loading} style={s.regWrap} activeOpacity={0.85}>
              <LinearGradient colors={["#F5C542", "#E8B830", "#D4A017"]} style={s.regBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                {loading
                  ? <ActivityIndicator color={COLORS.textPrimary} size="small" />
                  : <Text style={s.regText}>Create Account →</Text>}
              </LinearGradient>
            </TouchableOpacity>

            {/* Sign in link — uses goBack() NOT navigate("Login") to avoid crash */}
            <TouchableOpacity onPress={() => navigation.goBack()} style={{ alignItems: "center", paddingBottom: 40 }}>
              <Text style={s.loginLink}>
                Already have an account?{"  "}
                <Text style={s.loginBold}>Sign In</Text>
              </Text>
            </TouchableOpacity>

          </ScrollView>
        </Animated.View>
      </LinearGradient>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  bg:   { flex: 1 },
  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingTop: 56, paddingHorizontal: 20, paddingBottom: 16,
  },
  backBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.1)",
    justifyContent: "center", alignItems: "center",
  },
  backArrow: { color: COLORS.gold, fontSize: 30, marginTop: -2 },
  logoCircle: { width: 44, height: 44, borderRadius: 22, overflow: "hidden", borderWidth: 2, borderColor: COLORS.gold },
  logoImg: { width: "100%", height: "100%" },
  heading: { fontSize: 30, fontWeight: "800", color: COLORS.gold, marginBottom: 4 },
  sub: { color: COLORS.textLight, fontSize: 14 },

  card: {
    flex: 1, backgroundColor: COLORS.white,
    borderTopLeftRadius: 36, borderTopRightRadius: 36,
    paddingHorizontal: 24, paddingTop: 26,
  },

  roleHeading: { fontWeight: "700", fontSize: 14, color: COLORS.textPrimary, marginBottom: 12 },
  roleContainer: {
    flexDirection: "row", backgroundColor: "#EEF5F0",
    borderRadius: 20, padding: 4, height: 88, marginBottom: 22,
    position: "relative", overflow: "hidden",
  },
  rolePill: { position: "absolute", top: 4, bottom: 4, backgroundColor: COLORS.forestMid, borderRadius: 16 },
  roleBtn: { flex: 1, alignItems: "center", justifyContent: "center", gap: 2, zIndex: 1 },
  roleEmoji: { fontSize: 24 },
  roleName: { fontSize: 14, fontWeight: "800", color: "#7A9A85" },
  roleNameActive: { color: COLORS.gold },
  roleHint: { fontSize: 11, color: "#9ABAA5" },
  roleHintActive: { color: "rgba(207,232,207,0.85)" },

  fieldWrap: { marginBottom: 16 },
  fieldLabel: { fontWeight: "700", fontSize: 13, color: COLORS.textPrimary, marginBottom: 8, letterSpacing: 0.2 },
  inputBox: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "#F2F7F4", borderRadius: 16,
    paddingHorizontal: 14, borderWidth: 1.5, borderColor: "transparent",
  },
  inputFocused: { borderColor: COLORS.leaf, backgroundColor: "#EAF5EF" },
  inputIcon: { fontSize: 17, marginRight: 10 },
  input: { flex: 1, height: 50, fontSize: 15, color: COLORS.textPrimary },
  eyeBtn: { padding: 8 },
  eyeIcon: { fontSize: 17 },

  tipBox: {
    backgroundColor: "#FFF9E8", borderRadius: 14, padding: 14,
    marginBottom: 16, borderWidth: 1, borderColor: "rgba(212,160,23,0.3)",
  },
  tipTitle: { color: "#7A6000", fontSize: 13, fontWeight: "800", marginBottom: 5 },
  tipText: { color: "#7A6000", fontSize: 12, lineHeight: 18 },
  tipBold: { fontWeight: "900" },

  regWrap: { borderRadius: 32, overflow: "hidden", marginTop: 8, marginBottom: 18, ...SHADOW.gold },
  regBtn:  { padding: 18, alignItems: "center" },
  regText: { color: COLORS.textPrimary, fontWeight: "900", fontSize: 16 },
  loginLink: { color: "#7A9A85", fontSize: 14 },
  loginBold: { color: COLORS.textPrimary, fontWeight: "800" },
});

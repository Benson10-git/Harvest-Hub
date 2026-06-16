import React, { useState, useEffect, useRef } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, ActivityIndicator, StatusBar, Image, Animated,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";
import { useNavigation } from "@react-navigation/native";
import { COLORS, SHADOW } from "../theme";

export default function ProfileScreen() {
  const { user, profile, fetchProfile, signOut } = useAuth();
  const navigation = useNavigation<any>();

  const [editing,  setEditing]  = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [focused,  setFocused]  = useState<string | null>(null);

  // ── Form state synced from profile ──
  const [fullName, setFullName] = useState("");
  const [phone,    setPhone]    = useState("");
  const [address,  setAddress]  = useState("");

  // Sync form fields whenever profile loads or changes
  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || "");
      setPhone(profile.phone        || "");
      setAddress(profile.address    || "");
    }
  }, [profile]);

  // Animation
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 70, friction: 10, useNativeDriver: true }),
    ]).start();
  }, []);

  const isFarmer   = profile?.role === "farmer";
  const avatarLetter = profile?.full_name?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || "?";

  const handleSave = async () => {
    setLoading(true);
    const { error } = await supabase.from("profiles").upsert({
      id:        user?.id,
      full_name: fullName.trim(),
      phone:     phone.trim(),
      address:   address.trim(),
      role:      profile?.role,
      email:     user?.email,
    });
    setLoading(false);
    if (error) { Alert.alert("Error", error.message); return; }
    await fetchProfile(user?.id);
    setEditing(false);
    Alert.alert("✅ Profile Updated", "Your information has been saved.");
  };

  const handleCancelEdit = () => {
    // Reset to saved values on cancel
    setFullName(profile?.full_name || "");
    setPhone(profile?.phone        || "");
    setAddress(profile?.address    || "");
    setEditing(false);
  };

  const farmerLinks = [
    { label: "📊  My Dashboard",    screen: "FarmerDashboard" },
    { label: "➕  List New Product", screen: "AddProduct"       },
    { label: "🏠  Marketplace",      screen: "Home"             },
  ];

  const buyerLinks = [
    { label: "📦  My Orders",    screen: "OrderHistory" },
    { label: "🛒  My Cart",      screen: "Cart"         },
    { label: "🏠  Marketplace",  screen: "Home"         },
  ];

  const quickLinks = isFarmer ? farmerLinks : buyerLinks;

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── TOP GREEN SECTION ── */}
        <LinearGradient colors={["#040E08", "#071C0F", "#0A2E1A"]} style={s.topSection}>

          {/* Header row */}
          <View style={s.header}>
            <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
              <Text style={s.backText}>‹</Text>
            </TouchableOpacity>
            <Text style={s.headerTitle}>My Profile</Text>
            <TouchableOpacity
              style={editing ? s.saveChip : s.editChip}
              onPress={() => editing ? handleSave() : setEditing(true)}
            >
              {loading
                ? <ActivityIndicator color={editing ? COLORS.textPrimary : COLORS.gold} size="small" />
                : <Text style={editing ? s.saveChipText : s.editChipText}>{editing ? "Save ✓" : "Edit"}</Text>
              }
            </TouchableOpacity>
          </View>

          {/* Avatar + name */}
          <Animated.View style={[s.avatarSection, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            <LinearGradient colors={["#F5C542", "#D4A017"]} style={s.avatarRing}>
              <View style={s.avatar}>
                <Text style={s.avatarLetter}>{avatarLetter}</Text>
              </View>
            </LinearGradient>

            <Text style={s.userName}>{profile?.full_name || user?.email?.split("@")[0] || "User"}</Text>

            {/* Role badge */}
            <LinearGradient
              colors={isFarmer ? ["#0A2E1A", "#1B7A3E"] : ["#1a1a3a", "#2d2d6b"]}
              style={s.roleBadge}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            >
              <Text style={s.roleText}>
                {isFarmer ? "🌾  Farmer Account" : "🛒  Buyer Account"}
              </Text>
            </LinearGradient>

            <Text style={s.userEmail}>{user?.email}</Text>

            {/* Phone quick-display */}
            {profile?.phone ? (
              <Text style={s.userPhone}>📞 {profile.phone}</Text>
            ) : null}
          </Animated.View>
        </LinearGradient>

        {/* ── FARMER TOOLS BANNER (farmers only) ── */}
        {isFarmer && (
          <Animated.View style={[s.farmerBanner, { opacity: fadeAnim }]}>
            <LinearGradient colors={["#0A2E1A", "#0F3D22"]} style={s.farmerBannerInner}>
              <Text style={s.farmerBannerTitle}>🌾 Farmer Tools</Text>
              <Text style={s.farmerBannerSub}>List products, manage your inventory & view sales</Text>
              <View style={s.farmerBtnRow}>
                <TouchableOpacity
                  style={s.farmerBtnGold}
                  onPress={() => navigation.navigate("AddProduct")}
                >
                  <LinearGradient colors={["#F5C542", "#D4A017"]} style={s.farmerBtnGradient}>
                    <Text style={s.farmerBtnGoldText}>➕ List Product</Text>
                  </LinearGradient>
                </TouchableOpacity>
                <TouchableOpacity
                  style={s.farmerBtnOutline}
                  onPress={() => navigation.navigate("FarmerDashboard")}
                >
                  <Text style={s.farmerBtnOutlineText}>📊 Dashboard</Text>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </Animated.View>
        )}

        {/* ── BUYER TOOLS BANNER (buyers only) ── */}
        {!isFarmer && (
          <Animated.View style={[s.buyerBanner, { opacity: fadeAnim }]}>
            <LinearGradient colors={["#1a1a3a", "#2a2a5a"]} style={s.buyerBannerInner}>
              <Text style={s.buyerBannerTitle}>🛒 Shopping Tools</Text>
              <Text style={s.buyerBannerSub}>Browse fresh produce, track your orders</Text>
              <View style={s.farmerBtnRow}>
                <TouchableOpacity
                  style={s.farmerBtnGold}
                  onPress={() => navigation.navigate("Home")}
                >
                  <LinearGradient colors={["#F5C542", "#D4A017"]} style={s.farmerBtnGradient}>
                    <Text style={s.farmerBtnGoldText}>🌿 Browse Market</Text>
                  </LinearGradient>
                </TouchableOpacity>
                <TouchableOpacity
                  style={s.farmerBtnOutline}
                  onPress={() => navigation.navigate("OrderHistory")}
                >
                  <Text style={s.farmerBtnOutlineText}>📦 My Orders</Text>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </Animated.View>
        )}

        {/* ── PERSONAL INFO CARD ── */}
        <View style={s.card}>
          <View style={s.cardTitleRow}>
            <Text style={s.cardTitle}>Personal Information</Text>
            {editing && (
              <TouchableOpacity onPress={handleCancelEdit}>
                <Text style={s.cancelText}>Cancel</Text>
              </TouchableOpacity>
            )}
          </View>

          {[
            { key: "name",  label: "Full Name",     val: fullName, set: setFullName, placeholder: "Your full name"       },
            { key: "phone", label: "Phone Number",  val: phone,    set: setPhone,    placeholder: "+232 XX XXX XXX"      },
            { key: "addr",  label: "Address",       val: address,  set: setAddress,  placeholder: "Your address"         },
          ].map((f) => (
            <View key={f.key} style={s.fieldRow}>
              <Text style={s.fieldLabel}>{f.label}</Text>
              {editing ? (
                <View style={[s.inputBox, focused === f.key && s.inputFocused]}>
                  <TextInput
                    style={s.input}
                    value={f.val}
                    onChangeText={f.set}
                    placeholder={f.placeholder}
                    placeholderTextColor="#A8C0B0"
                    onFocus={() => setFocused(f.key)}
                    onBlur={() => setFocused(null)}
                  />
                </View>
              ) : (
                <Text style={[s.fieldValue, !f.val && s.fieldEmpty]}>
                  {f.val || "Not set — tap Edit to add"}
                </Text>
              )}
            </View>
          ))}

          {/* Email (read-only always) */}
          <View style={s.fieldRow}>
            <Text style={s.fieldLabel}>Email Address</Text>
            <Text style={s.fieldValue}>{user?.email || "—"}</Text>
          </View>

          {/* Account type (read-only) */}
          <View style={s.fieldRow}>
            <Text style={s.fieldLabel}>Account Type</Text>
            <View style={[s.typeChip, isFarmer ? s.typeChipFarmer : s.typeChipBuyer]}>
              <Text style={[s.typeChipText, isFarmer ? s.typeChipTextFarmer : s.typeChipTextBuyer]}>
                {isFarmer ? "🌾 Farmer" : "🛒 Buyer"}
              </Text>
            </View>
          </View>

          {editing && (
            <TouchableOpacity style={s.saveBtn} onPress={handleSave} disabled={loading}>
              <LinearGradient colors={["#F5C542", "#D4A017"]} style={s.saveBtnInner}>
                {loading
                  ? <ActivityIndicator color={COLORS.textPrimary} size="small" />
                  : <Text style={s.saveBtnText}>Save Changes ✓</Text>
                }
              </LinearGradient>
            </TouchableOpacity>
          )}
        </View>

        {/* ── QUICK LINKS ── */}
        <View style={s.card}>
          <Text style={s.cardTitle}>Quick Navigation</Text>
          {quickLinks.map((link, i) => (
            <TouchableOpacity
              key={i}
              style={[s.linkRow, i < quickLinks.length - 1 && s.linkBorder]}
              onPress={() => navigation.navigate(link.screen)}
              activeOpacity={0.7}
            >
              <Text style={s.linkText}>{link.label}</Text>
              <Text style={s.linkArrow}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── APP INFO ── */}
        <View style={[s.card, s.appCard]}>
          <LinearGradient colors={["#0A2E1A", "#071C0F"]} style={s.appCardInner}>
            <View style={s.appLogoRow}>
              <View style={s.appLogoCircle}>
                <Image source={require("../../assets/images/logo.png")} style={s.appLogo} />
              </View>
              <View>
                <Text style={s.appName}>HarvestHub</Text>
                <Text style={s.appVersion}>v1.0.0 · Sierra Leone 🇸🇱</Text>
              </View>
            </View>
            <Text style={s.appDesc}>
              Connecting Sierra Leone's farmers directly with buyers for a smarter, fairer marketplace.
            </Text>
          </LinearGradient>
        </View>

        {/* ── SIGN OUT ── */}
        <TouchableOpacity style={s.signOutWrap} onPress={signOut}>
          <View style={s.signOutBtn}>
            <Text style={s.signOutText}>🚪  Sign Out</Text>
          </View>
        </TouchableOpacity>

        <View style={{ height: 50 }} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.offWhite },

  topSection: { paddingBottom: 32 },
  header: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingTop: 56, paddingHorizontal: 20, paddingBottom: 10,
  },
  backBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.1)", justifyContent: "center", alignItems: "center",
  },
  backText: { color: COLORS.gold, fontSize: 30, marginTop: -3 },
  headerTitle: { color: COLORS.gold, fontWeight: "900", fontSize: 18 },
  editChip: {
    backgroundColor: "rgba(245,197,66,0.15)", borderWidth: 1,
    borderColor: "rgba(245,197,66,0.4)", paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
  },
  editChipText: { color: COLORS.gold, fontWeight: "800", fontSize: 14 },
  saveChip: { backgroundColor: COLORS.gold, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  saveChipText: { color: COLORS.textPrimary, fontWeight: "900", fontSize: 14 },

  avatarSection: { alignItems: "center", paddingTop: 10 },
  avatarRing: { width: 106, height: 106, borderRadius: 53, padding: 3, marginBottom: 14, ...SHADOW.gold },
  avatar: { flex: 1, borderRadius: 51, backgroundColor: COLORS.forestMid, justifyContent: "center", alignItems: "center" },
  avatarLetter: { fontSize: 42, fontWeight: "900", color: COLORS.gold },
  userName: { color: COLORS.white, fontWeight: "900", fontSize: 22, marginBottom: 10 },
  roleBadge: { paddingHorizontal: 20, paddingVertical: 7, borderRadius: 22, marginBottom: 8 },
  roleText: { color: COLORS.gold, fontWeight: "800", fontSize: 13 },
  userEmail: { color: COLORS.textLight, fontSize: 13, marginBottom: 4 },
  userPhone: { color: "rgba(207,232,207,0.7)", fontSize: 13 },

  // Farmer banner
  farmerBanner: { marginHorizontal: 20, marginTop: 16, borderRadius: 20, overflow: "hidden", ...SHADOW.green },
  farmerBannerInner: { padding: 20 },
  farmerBannerTitle: { color: COLORS.gold, fontWeight: "900", fontSize: 16, marginBottom: 4 },
  farmerBannerSub: { color: COLORS.textLight, fontSize: 13, marginBottom: 16 },
  farmerBtnRow: { flexDirection: "row", gap: 12 },
  farmerBtnGold: { flex: 1, borderRadius: 22, overflow: "hidden" },
  farmerBtnGradient: { paddingVertical: 12, alignItems: "center" },
  farmerBtnGoldText: { color: COLORS.textPrimary, fontWeight: "900", fontSize: 13 },
  farmerBtnOutline: {
    flex: 1, borderWidth: 1.5, borderColor: "rgba(245,197,66,0.4)",
    borderRadius: 22, paddingVertical: 12, alignItems: "center",
  },
  farmerBtnOutlineText: { color: COLORS.gold, fontWeight: "800", fontSize: 13 },

  // Buyer banner
  buyerBanner: { marginHorizontal: 20, marginTop: 16, borderRadius: 20, overflow: "hidden", ...SHADOW.sm },
  buyerBannerInner: { padding: 20 },
  buyerBannerTitle: { color: COLORS.gold, fontWeight: "900", fontSize: 16, marginBottom: 4 },
  buyerBannerSub: { color: "rgba(207,220,255,0.75)", fontSize: 13, marginBottom: 16 },

  card: {
    backgroundColor: COLORS.white, borderRadius: 22,
    marginHorizontal: 20, marginTop: 16, padding: 20, ...SHADOW.sm,
  },
  cardTitleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  cardTitle: { fontWeight: "900", color: COLORS.textPrimary, fontSize: 16 },
  cancelText: { color: COLORS.error, fontWeight: "700", fontSize: 14 },

  fieldRow: { marginBottom: 18 },
  fieldLabel: { color: COLORS.textMuted, fontSize: 12, fontWeight: "700", marginBottom: 6, letterSpacing: 0.4, textTransform: "uppercase" },
  fieldValue: { color: COLORS.textPrimary, fontSize: 15, fontWeight: "600" },
  fieldEmpty: { color: COLORS.textMuted, fontStyle: "italic", fontWeight: "400" },

  inputBox: {
    backgroundColor: "#F2F7F4", borderRadius: 14,
    paddingHorizontal: 14, borderWidth: 1.5, borderColor: "transparent",
  },
  inputFocused: { borderColor: COLORS.leaf, backgroundColor: "#EAF5EF" },
  input: { height: 48, fontSize: 15, color: COLORS.textPrimary },

  typeChip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16, alignSelf: "flex-start" },
  typeChipFarmer: { backgroundColor: "#EAF5EE", borderWidth: 1, borderColor: "#C5E8CE" },
  typeChipBuyer:  { backgroundColor: "#EEF0FF", borderWidth: 1, borderColor: "#C5C9F0" },
  typeChipText: { fontWeight: "800", fontSize: 13 },
  typeChipTextFarmer: { color: COLORS.leaf },
  typeChipTextBuyer:  { color: "#3a3aaa" },

  saveBtn: { borderRadius: 22, overflow: "hidden", marginTop: 8, ...SHADOW.gold },
  saveBtnInner: { padding: 16, alignItems: "center" },
  saveBtnText: { color: COLORS.textPrimary, fontWeight: "900", fontSize: 15 },

  linkRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 15 },
  linkBorder: { borderBottomWidth: 1, borderBottomColor: "#F0F5F2" },
  linkText: { color: COLORS.textPrimary, fontSize: 15 },
  linkArrow: { color: COLORS.textMuted, fontSize: 22 },

  appCard: { padding: 0, overflow: "hidden" },
  appCardInner: { padding: 20 },
  appLogoRow: { flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 12 },
  appLogoCircle: { width: 48, height: 48, borderRadius: 24, overflow: "hidden", borderWidth: 2, borderColor: COLORS.gold },
  appLogo: { width: "100%", height: "100%" },
  appName: { color: COLORS.gold, fontWeight: "900", fontSize: 17 },
  appVersion: { color: COLORS.textLight, fontSize: 12, marginTop: 2 },
  appDesc: { color: COLORS.textLight, fontSize: 13, lineHeight: 20 },

  signOutWrap: { marginHorizontal: 20, marginTop: 16 },
  signOutBtn: {
    backgroundColor: "#FEF0EF", borderWidth: 1.5, borderColor: "#FADBD8",
    padding: 17, borderRadius: 30, alignItems: "center",
  },
  signOutText: { color: "#E74C3C", fontWeight: "900", fontSize: 16 },
});

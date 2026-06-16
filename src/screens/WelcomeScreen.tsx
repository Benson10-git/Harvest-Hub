import React, { useEffect, useRef } from "react";
import {
  View, Text, StyleSheet, TouchableOpacity, Image,
  Animated, Dimensions, StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { COLORS, SHADOW } from "../theme";

const { width, height } = Dimensions.get("window");

// Floating orb component
const Orb = ({ delay, x, size, duration, color }: any) => {
  const anim = useRef(new Animated.Value(0)).current;
  const opAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(anim, { toValue: 1, duration, useNativeDriver: true }),
          Animated.sequence([
            Animated.timing(opAnim, { toValue: 1, duration: duration * 0.2, useNativeDriver: true }),
            Animated.timing(opAnim, { toValue: 0.6, duration: duration * 0.6, useNativeDriver: true }),
            Animated.timing(opAnim, { toValue: 0, duration: duration * 0.2, useNativeDriver: true }),
          ]),
        ]),
        Animated.timing(anim, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);
  return (
    <Animated.View style={{
      position: "absolute", left: x, bottom: -size / 2,
      width: size, height: size, borderRadius: size / 2,
      backgroundColor: color || "rgba(245,197,66,0.1)",
      opacity: opAnim,
      transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [0, -(height * 0.75)] }) }],
    }} />
  );
};

export default function WelcomeScreen() {
  const navigation = useNavigation<any>();

  const logoScale  = useRef(new Animated.Value(0.3)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const ringScale  = useRef(new Animated.Value(0.5)).current;
  const ring2Scale = useRef(new Animated.Value(0.5)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const titleY = useRef(new Animated.Value(24)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const cardY = useRef(new Animated.Value(60)).current;
  const pulse  = useRef(new Animated.Value(1)).current;
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Logo entrance
    Animated.parallel([
      Animated.spring(logoScale,   { toValue: 1, tension: 55, friction: 7, useNativeDriver: true }),
      Animated.timing(logoOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(ringScale,   { toValue: 1, tension: 40, friction: 8, useNativeDriver: true }),
      Animated.spring(ring2Scale,  { toValue: 1, tension: 30, friction: 8, useNativeDriver: true }),
    ]).start();

    // Title
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(titleOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.spring(titleY, { toValue: 0, tension: 70, friction: 10, useNativeDriver: true }),
      ]).start();
    }, 350);

    // Card
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(cardOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(cardY, { toValue: 0, tension: 55, friction: 9, useNativeDriver: true }),
      ]).start();
    }, 650);

    // Pulse
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.1, duration: 2000, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1,   duration: 2000, useNativeDriver: true }),
      ])
    );
    pulseLoop.start();

    // Shimmer on title
    const shimLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, { toValue: 1, duration: 2500, useNativeDriver: false }),
        Animated.timing(shimmer, { toValue: 0, duration: 2500, useNativeDriver: false }),
      ])
    );
    shimLoop.start();

    return () => { pulseLoop.stop(); shimLoop.stop(); };
  }, []);

  const features = [
    { icon: "🌾", label: "Fresh Produce", desc: "Direct from farm" },
    { icon: "💰", label: "Fair NLE Prices", desc: "No middlemen" },
    { icon: "🔒", label: "Secure Pay", desc: "Orange Money & more" },
    { icon: "🚚", label: "Fast Delivery", desc: "To your door" },
  ];

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <LinearGradient colors={["#040E08", "#071C0F", "#0A2E1A", "#0D3B1E"]} locations={[0, 0.3, 0.7, 1]} style={s.bg}>

        {/* Floating orbs */}
        {[
          { delay:0,    x:20,         size:90, duration:7000, color:"rgba(245,197,66,0.07)" },
          { delay:1200, x:width*0.6,  size:60, duration:9000, color:"rgba(27,122,62,0.12)" },
          { delay:600,  x:width*0.8,  size:110,duration:8000, color:"rgba(245,197,66,0.05)" },
          { delay:2000, x:width*0.3,  size:45, duration:6500, color:"rgba(76,175,125,0.1)" },
          { delay:3000, x:width*0.1,  size:70, duration:10000,color:"rgba(245,197,66,0.06)" },
        ].map((o,i) => <Orb key={i} {...o} />)}

        {/* HERO SECTION */}
        <View style={s.hero}>
          {/* Animated rings */}
          <Animated.View style={[s.ring3, { transform:[{scale: pulse},{scale: ring2Scale}] }]} />
          <Animated.View style={[s.ring2, { transform:[{scale: pulse},{scale: ringScale}] }]} />
          <Animated.View style={[s.ring1, { transform:[{scale: pulse}] }]} />

          {/* Logo */}
          <Animated.View style={{ opacity: logoOpacity, transform:[{scale: logoScale}] }}>
            <View style={s.logoOuter}>
              <LinearGradient colors={["#D4A017","#F5C542","#FFD97D"]} style={s.logoGradBorder}>
                <View style={s.logoInner}>
                  <Image source={require("../../assets/images/logo.png")} style={s.logoImg} resizeMode="cover" />
                </View>
              </LinearGradient>
              {/* Gold glow dot */}
              <View style={s.glowDot} />
            </View>
          </Animated.View>

          {/* Title */}
          <Animated.View style={{ opacity: titleOpacity, transform:[{translateY: titleY}], alignItems:"center", marginTop:22 }}>
            <Text style={s.appName}>HarvestHub</Text>
            <View style={s.dividerRow}>
              <View style={s.divLine} />
              <Text style={s.tagline}>From Farm to Your Table</Text>
              <View style={s.divLine} />
            </View>
            <View style={s.badgeRow}>
              <View style={s.badge}><Text style={s.badgeText}>🇸🇱 Sierra Leone</Text></View>
              <View style={[s.badge, s.badge2]}><Text style={s.badge2Text}>Est. 2026</Text></View>
            </View>
          </Animated.View>
        </View>

        {/* BOTTOM CARD */}
        <Animated.View style={[s.card, { opacity: cardOpacity, transform:[{translateY: cardY}] }]}>
          <View style={s.cardHandle} />

          <Text style={s.cardTitle}>Premier Farmer{"\n"}Marketplace</Text>
          <Text style={s.cardSub}>
            Connecting Sierra Leone's farmers directly with buyers — fresher produce, fairer NLE prices, zero middlemen.
          </Text>

          {/* Features */}
          <View style={s.featGrid}>
            {features.map((f, i) => (
              <View key={i} style={s.featItem}>
                <LinearGradient colors={["#EAF5EE","#D5EDDE"]} style={s.featIconBg}>
                  <Text style={s.featIconText}>{f.icon}</Text>
                </LinearGradient>
                <View style={{ flex:1 }}>
                  <Text style={s.featLabel}>{f.label}</Text>
                  <Text style={s.featDesc}>{f.desc}</Text>
                </View>
              </View>
            ))}
          </View>

          {/* Buttons */}
          <TouchableOpacity onPress={() => navigation.navigate("Register")} activeOpacity={0.88} style={s.primaryWrap}>
            <LinearGradient colors={["#F5C542","#E8B830","#D4A017"]} style={s.primaryBtn} start={{x:0,y:0}} end={{x:1,y:0}}>
              <Text style={s.primaryText}>Get Started</Text>
              <Text style={s.primaryArrow}>→</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate("Login")} style={s.secondaryBtn} activeOpacity={0.8}>
            <Text style={s.secondaryText}>I already have an account</Text>
          </TouchableOpacity>

          <Text style={s.footer}>🌿 Empowering local agriculture</Text>
        </Animated.View>
      </LinearGradient>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex:1 },
  bg:   { flex:1 },
  hero: { flex:1, alignItems:"center", justifyContent:"center", paddingTop:50 },

  ring1: { position:"absolute", width:170, height:170, borderRadius:85, borderWidth:1.5, borderColor:"rgba(245,197,66,0.25)" },
  ring2: { position:"absolute", width:220, height:220, borderRadius:110, borderWidth:1, borderColor:"rgba(245,197,66,0.12)" },
  ring3: { position:"absolute", width:280, height:280, borderRadius:140, borderWidth:0.5, borderColor:"rgba(245,197,66,0.06)" },

  logoOuter: { alignItems:"center", justifyContent:"center" },
  logoGradBorder: { width:148, height:148, borderRadius:74, padding:3, ...SHADOW.gold },
  logoInner: { flex:1, borderRadius:72, overflow:"hidden", backgroundColor:COLORS.forestMid },
  logoImg: { width:"100%", height:"100%" },
  glowDot: { position:"absolute", bottom:6, right:6, width:24, height:24, borderRadius:12, backgroundColor:COLORS.gold, borderWidth:3, borderColor:COLORS.forestMid },

  appName: { fontSize:44, fontWeight:"900", color:COLORS.gold, letterSpacing:1.5 },
  dividerRow: { flexDirection:"row", alignItems:"center", gap:10, marginTop:8 },
  divLine: { width:28, height:1, backgroundColor:"rgba(207,232,207,0.35)" },
  tagline: { color:COLORS.textLight, fontSize:13, letterSpacing:0.6 },
  badgeRow: { flexDirection:"row", gap:8, marginTop:12 },
  badge: { backgroundColor:"rgba(245,197,66,0.15)", borderWidth:1, borderColor:"rgba(245,197,66,0.3)", paddingHorizontal:12, paddingVertical:5, borderRadius:20 },
  badgeText: { color:COLORS.gold, fontSize:12, fontWeight:"700" },
  badge2: { backgroundColor:"rgba(255,255,255,0.08)", borderColor:"rgba(255,255,255,0.2)" },
  badge2Text: { color:COLORS.textLight, fontSize:12, fontWeight:"600" },

  card: {
    backgroundColor:COLORS.white,
    borderTopLeftRadius:40, borderTopRightRadius:40,
    paddingHorizontal:26, paddingTop:14, paddingBottom:36,
    ...SHADOW.lg,
  },
  cardHandle: { width:44, height:5, backgroundColor:"#E0E0E0", borderRadius:3, alignSelf:"center", marginBottom:22 },
  cardTitle: { fontSize:26, fontWeight:"800", color:COLORS.textPrimary, lineHeight:34, marginBottom:10 },
  cardSub: { color:"#5A7A65", fontSize:14, lineHeight:22, marginBottom:24 },

  featGrid: { flexDirection:"row", flexWrap:"wrap", gap:12, marginBottom:26 },
  featItem: { width:(width-52-12)/2, flexDirection:"row", alignItems:"center", gap:10, backgroundColor:COLORS.mist, borderRadius:16, padding:12 },
  featIconBg: { width:42, height:42, borderRadius:13, justifyContent:"center", alignItems:"center" },
  featIconText: { fontSize:20 },
  featLabel: { color:COLORS.textPrimary, fontWeight:"700", fontSize:13 },
  featDesc: { color:COLORS.textSecondary, fontSize:11, marginTop:1 },

  primaryWrap: { borderRadius:32, overflow:"hidden", marginBottom:12, ...SHADOW.gold },
  primaryBtn: { flexDirection:"row", padding:18, alignItems:"center", justifyContent:"center", gap:8 },
  primaryText: { color:COLORS.textPrimary, fontWeight:"900", fontSize:16, letterSpacing:0.3 },
  primaryArrow: { color:COLORS.textPrimary, fontWeight:"900", fontSize:18 },

  secondaryBtn: { borderWidth:1.5, borderColor:"#CBD8CF", padding:16, borderRadius:32, alignItems:"center", marginBottom:20 },
  secondaryText: { color:COLORS.textSecondary, fontWeight:"700", fontSize:15 },
  footer: { textAlign:"center", color:"#B0C4BA", fontSize:12 },
});

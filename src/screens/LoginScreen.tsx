import React, { useState, useRef, useEffect } from "react";
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  Image, ScrollView, ActivityIndicator, Alert, Animated, StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { supabase } from "../lib/supabase";
import { COLORS, SHADOW } from "../theme";

export default function LoginScreen() {
  const navigation = useNavigation<any>();
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [loading,  setLoading]  = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [focused,  setFocused]  = useState<string|null>(null);

  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue:1, duration:600, useNativeDriver:true }),
      Animated.spring(slideAnim, { toValue:0, tension:70, friction:10, useNativeDriver:true }),
    ]).start();
  }, []);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert("Missing Fields", "Please fill in all fields."); return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email:email.trim(), password });
    setLoading(false);
    if (error) Alert.alert("Login Failed", error.message);
  };

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <LinearGradient colors={["#040E08","#071C0F","#0A2E1A"]} style={s.bg}>

        <View style={s.header}>
          <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
            <Text style={s.backArrow}>‹</Text>
          </TouchableOpacity>
          <View style={s.logoCircle}>
            <Image source={require("../../assets/images/logo.png")} style={s.logoImg} />
          </View>
          <View style={{ width:44 }} />
        </View>

        <Animated.View style={{ opacity:fadeAnim, transform:[{translateY:slideAnim}], paddingHorizontal:26, paddingBottom:14 }}>
          <Text style={s.heading}>Welcome back 👋</Text>
          <Text style={s.sub}>Sign in to your HarvestHub account</Text>
        </Animated.View>

        <Animated.View style={[s.card, { opacity:fadeAnim, transform:[{translateY:slideAnim}] }]}>
          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

            <View style={s.fieldWrap}>
              <Text style={s.fieldLabel}>Email Address</Text>
              <View style={[s.inputBox, focused==="email" && s.inputFocused]}>
                <Text style={s.icon}>✉️</Text>
                <TextInput
                  style={s.input}
                  placeholder="your@email.com"
                  placeholderTextColor="#A8C0B0"
                  value={email} onChangeText={setEmail}
                  keyboardType="email-address" autoCapitalize="none"
                  onFocus={()=>setFocused("email")} onBlur={()=>setFocused(null)}
                />
              </View>
            </View>

            <View style={s.fieldWrap}>
              <Text style={s.fieldLabel}>Password</Text>
              <View style={[s.inputBox, focused==="pass" && s.inputFocused]}>
                <Text style={s.icon}>🔒</Text>
                <TextInput
                  style={[s.input,{flex:1}]}
                  placeholder="Your password"
                  placeholderTextColor="#A8C0B0"
                  secureTextEntry={!showPass}
                  value={password} onChangeText={setPassword}
                  onFocus={()=>setFocused("pass")} onBlur={()=>setFocused(null)}
                />
                <TouchableOpacity onPress={()=>setShowPass(!showPass)} style={s.eyeBtn}>
                  <Text style={{fontSize:17}}>{showPass?"🙈":"👁️"}</Text>
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity onPress={handleLogin} disabled={loading} style={s.btnWrap}>
              <LinearGradient colors={["#F5C542","#E8B830","#D4A017"]} style={s.btn} start={{x:0,y:0}} end={{x:1,y:0}}>
                {loading
                  ? <ActivityIndicator color={COLORS.textPrimary} />
                  : <Text style={s.btnText}>Sign In →</Text>}
              </LinearGradient>
            </TouchableOpacity>

            <View style={s.divRow}>
              <View style={s.divLine} /><Text style={s.divText}>New to HarvestHub?</Text><View style={s.divLine} />
            </View>

            <TouchableOpacity style={s.regBtn} onPress={() => navigation.navigate("Register")}>
              <Text style={s.regText}>Create an Account</Text>
            </TouchableOpacity>
          </ScrollView>
        </Animated.View>
      </LinearGradient>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex:1 },
  bg:   { flex:1 },
  header: { flexDirection:"row", alignItems:"center", justifyContent:"space-between", paddingTop:56, paddingHorizontal:20, paddingBottom:20 },
  backBtn: { width:44, height:44, borderRadius:22, backgroundColor:"rgba(255,255,255,0.1)", justifyContent:"center", alignItems:"center" },
  backArrow: { color:COLORS.gold, fontSize:30, marginTop:-2 },
  logoCircle: { width:44, height:44, borderRadius:22, overflow:"hidden", borderWidth:2, borderColor:COLORS.gold },
  logoImg: { width:"100%", height:"100%" },
  heading: { fontSize:32, fontWeight:"800", color:COLORS.gold, marginBottom:6 },
  sub: { color:COLORS.textLight, fontSize:14 },
  card: {
    flex:1, backgroundColor:COLORS.white,
    borderTopLeftRadius:36, borderTopRightRadius:36,
    paddingHorizontal:26, paddingTop:30, ...SHADOW.lg,
  },
  fieldWrap: { marginBottom:18 },
  fieldLabel: { fontWeight:"700", fontSize:13, color:COLORS.textPrimary, marginBottom:8, letterSpacing:0.2 },
  inputBox: {
    flexDirection:"row", alignItems:"center",
    backgroundColor:"#F2F7F4", borderRadius:16,
    paddingHorizontal:14, borderWidth:1.5, borderColor:"transparent",
  },
  inputFocused: { borderColor:COLORS.leaf, backgroundColor:"#EAF5EF" },
  icon: { fontSize:18, marginRight:10 },
  input: { flex:1, height:52, fontSize:15, color:COLORS.textPrimary },
  eyeBtn: { padding:8 },
  btnWrap: { borderRadius:32, overflow:"hidden", marginTop:8, marginBottom:26, ...SHADOW.gold },
  btn: { padding:18, alignItems:"center" },
  btnText: { color:COLORS.textPrimary, fontWeight:"900", fontSize:16, letterSpacing:0.5 },
  divRow: { flexDirection:"row", alignItems:"center", gap:12, marginBottom:22 },
  divLine: { flex:1, height:1, backgroundColor:"#E0E0E0" },
  divText: { color:"#9AB0A0", fontSize:13 },
  regBtn: { borderWidth:1.5, borderColor:COLORS.forestMid, padding:16, borderRadius:32, alignItems:"center", marginBottom:30 },
  regText: { color:COLORS.textPrimary, fontWeight:"700", fontSize:15 },
});

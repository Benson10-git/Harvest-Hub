import React, { useState } from "react";
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  Image, ScrollView, Alert, ActivityIndicator, StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as ImagePicker from "expo-image-picker";
import { supabase } from "../lib/supabase";
import { useNavigation } from "@react-navigation/native";
import { useAuth } from "../context/AuthContext";
import { COLORS, SHADOW } from "../theme";

const CATEGORIES = ["Vegetables","Fruits","Grains","Livestock","Dairy","Spices","Other"];

export default function AddProductScreen() {
  const navigation = useNavigation<any>();
  const { user, profile } = useAuth();

  const [name,        setName]        = useState("");
  const [price,       setPrice]       = useState("");
  const [category,    setCategory]    = useState("Vegetables");
  const [description, setDescription] = useState("");
  const [stock,       setStock]       = useState("");
  const [location,    setLocation]    = useState(profile?.address || "");
  const [image,       setImage]       = useState<string|null>(null);
  const [loading,     setLoading]     = useState(false);
  const [focused,     setFocused]     = useState<string|null>(null);

  const pickImage = async (source: "gallery"|"camera") => {
    const result = source === "gallery"
      ? await ImagePicker.launchImageLibraryAsync({ allowsEditing:true, quality:0.85, aspect:[4,3] })
      : await ImagePicker.launchCameraAsync({ allowsEditing:true, quality:0.85, aspect:[4,3] });
    if (!result.canceled) setImage(result.assets[0].uri);
  };

  const uploadImage = async () => {
    if (!image) return null;
    const fileName = `product_${Date.now()}.jpg`;
    const response = await fetch(image);
    const blob = await response.blob();
    const { error } = await supabase.storage.from("products").upload(fileName, blob, { contentType:"image/jpeg" });
    if (error) return null;
    const { data } = supabase.storage.from("products").getPublicUrl(fileName);
    return data.publicUrl;
  };

  const handleSubmit = async () => {
    if (!name || !price || !category) { Alert.alert("Missing Fields", "Name, price and category are required."); return; }
    if (!image) { Alert.alert("No Image", "Please add a product photo."); return; }
    setLoading(true);
    const imageUrl = await uploadImage();
    const { error } = await supabase.from("products").insert([{
      name, price: parseFloat(price), category, description,
      stock: parseInt(stock)||0,
      location: location || "Sierra Leone",
      farmer_name: profile?.full_name || "Local Farmer",
      farmer_id: user?.id,
      image: imageUrl,
    }]);
    setLoading(false);
    if (error) { Alert.alert("Error", error.message); return; }
    Alert.alert("Listed! 🎉", "Your product is now live on the marketplace.", [
      { text:"Add Another", onPress:() => { setName(""); setPrice(""); setDescription(""); setImage(null); setStock(""); } },
      { text:"Dashboard",   onPress:() => navigation.navigate("FarmerDashboard") },
    ]);
  };

  const fields = [
    { key:"name",  label:"Product Name *", placeholder:"e.g. Fresh Tomatoes",    val:name,  set:setName,  kb:"default" },
    { key:"price", label:"Price (NLE) *",  placeholder:"e.g. 15000",             val:price, set:setPrice, kb:"numeric" },
    { key:"stock", label:"Stock Quantity", placeholder:"e.g. 50",                val:stock, set:setStock, kb:"numeric" },
    { key:"loc",   label:"Your Location",  placeholder:"e.g. Bo, Sierra Leone",  val:location, set:setLocation, kb:"default" },
  ];

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <LinearGradient colors={["#040E08","#071C0F","#0A2E1A"]} style={s.topBg} />

      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
          <Text style={s.backText}>‹</Text>
        </TouchableOpacity>
        <Text style={s.headerTitle}>List a Product</Text>
        <View style={{ width:44 }} />
      </View>

      <ScrollView style={s.body} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

        {/* IMAGE SECTION */}
        {image ? (
          <View style={s.imgWrap}>
            <Image source={{ uri:image }} style={s.preview} />
            <TouchableOpacity style={s.changeImgBtn} onPress={() => pickImage("gallery")}>
              <Text style={s.changeImgText}>📷  Change Photo</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={s.imgPlaceholder}>
            <Text style={s.placeholderIcon}>📸</Text>
            <Text style={s.placeholderText}>Add a product photo</Text>
            <Text style={s.placeholderHint}>A great photo helps sell faster</Text>
            <View style={s.imgBtnRow}>
              <TouchableOpacity style={s.imgBtn} onPress={() => pickImage("camera")}>
                <Text style={s.imgBtnText}>📷  Camera</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.imgBtn, s.imgBtnSecondary]} onPress={() => pickImage("gallery")}>
                <Text style={s.imgBtnText2}>🖼  Gallery</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* FORM */}
        {fields.map((f) => (
          <View key={f.key} style={s.fieldWrap}>
            <Text style={s.fieldLabel}>{f.label}</Text>
            <View style={[s.inputBox, focused===f.key && s.inputFocused]}>
              <TextInput
                style={s.input}
                placeholder={f.placeholder}
                placeholderTextColor="#A8C0B0"
                value={f.val} onChangeText={f.set}
                keyboardType={f.kb as any}
                onFocus={()=>setFocused(f.key)} onBlur={()=>setFocused(null)}
              />
            </View>
          </View>
        ))}

        {/* CATEGORY */}
        <Text style={s.fieldLabel}>Category *</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.catScroll}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[s.catChip, category===cat && s.catChipActive]}
              onPress={() => setCategory(cat)}
            >
              <Text style={[s.catChipText, category===cat && s.catChipTextActive]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* DESCRIPTION */}
        <View style={s.fieldWrap}>
          <Text style={s.fieldLabel}>Description</Text>
          <View style={[s.inputBox, { height:100 }, focused==="desc" && s.inputFocused]}>
            <TextInput
              style={[s.input, { height:100, textAlignVertical:"top", paddingTop:14 }]}
              placeholder="Describe your product — freshness, origin, how it's grown…"
              placeholderTextColor="#A8C0B0"
              value={description} onChangeText={setDescription}
              multiline
              onFocus={()=>setFocused("desc")} onBlur={()=>setFocused(null)}
            />
          </View>
        </View>

        {/* SUBMIT */}
        <TouchableOpacity onPress={handleSubmit} disabled={loading} style={s.submitWrap}>
          <LinearGradient colors={["#F5C542","#E8B830","#D4A017"]} style={s.submitBtn} start={{x:0,y:0}} end={{x:1,y:0}}>
            {loading
              ? <ActivityIndicator color={COLORS.textPrimary} />
              : <Text style={s.submitText}>🌾  List on Marketplace</Text>}
          </LinearGradient>
        </TouchableOpacity>
        <View style={{ height:40 }} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex:1, backgroundColor:COLORS.offWhite },
  topBg: { position:"absolute", top:0, left:0, right:0, height:180 },
  header: { flexDirection:"row", justifyContent:"space-between", alignItems:"center", paddingTop:56, paddingHorizontal:20, paddingBottom:16 },
  backBtn: { width:44, height:44, borderRadius:22, backgroundColor:"rgba(255,255,255,0.1)", justifyContent:"center", alignItems:"center" },
  backText: { color:COLORS.gold, fontSize:30, marginTop:-3 },
  headerTitle: { color:COLORS.gold, fontWeight:"900", fontSize:18 },

  body: { flex:1, backgroundColor:COLORS.white, borderTopLeftRadius:28, borderTopRightRadius:28, padding:24 },

  imgWrap: { marginBottom:20 },
  preview: { width:"100%", height:210, borderRadius:18 },
  changeImgBtn: { marginTop:10, backgroundColor:COLORS.mist, borderRadius:14, padding:12, alignItems:"center" },
  changeImgText: { color:COLORS.textSecondary, fontWeight:"700", fontSize:14 },

  imgPlaceholder: { height:190, backgroundColor:COLORS.mist, borderRadius:18, justifyContent:"center", alignItems:"center", marginBottom:20, borderWidth:2, borderColor:"#D5EDDE", borderStyle:"dashed" },
  placeholderIcon: { fontSize:48 },
  placeholderText: { color:COLORS.textPrimary, fontWeight:"800", fontSize:15, marginTop:8 },
  placeholderHint: { color:COLORS.textMuted, fontSize:13, marginTop:3, marginBottom:16 },
  imgBtnRow: { flexDirection:"row", gap:12 },
  imgBtn: { backgroundColor:COLORS.forestMid, paddingHorizontal:20, paddingVertical:11, borderRadius:22 },
  imgBtnSecondary: { backgroundColor:"transparent", borderWidth:1.5, borderColor:COLORS.forestMid },
  imgBtnText: { color:COLORS.gold, fontWeight:"800", fontSize:13 },
  imgBtnText2: { color:COLORS.textPrimary, fontWeight:"800", fontSize:13 },

  fieldWrap: { marginBottom:16 },
  fieldLabel: { fontWeight:"800", fontSize:13, color:COLORS.textPrimary, marginBottom:8, letterSpacing:0.2 },
  inputBox: { backgroundColor:"#F2F7F4", borderRadius:16, paddingHorizontal:16, borderWidth:1.5, borderColor:"transparent" },
  inputFocused: { borderColor:COLORS.leaf, backgroundColor:"#EAF5EF" },
  input: { height:52, fontSize:15, color:COLORS.textPrimary },

  catScroll: { marginBottom:20 },
  catChip: { paddingHorizontal:16, paddingVertical:9, marginRight:10, borderRadius:22, borderWidth:1.5, borderColor:"#D5EDDE", backgroundColor:COLORS.mist },
  catChipActive: { backgroundColor:COLORS.forestMid, borderColor:COLORS.forestMid },
  catChipText: { color:COLORS.textSecondary, fontSize:13, fontWeight:"700" },
  catChipTextActive: { color:COLORS.gold },

  submitWrap: { borderRadius:30, overflow:"hidden", marginTop:8, ...SHADOW.gold },
  submitBtn: { padding:19, alignItems:"center" },
  submitText: { color:COLORS.textPrimary, fontWeight:"900", fontSize:16 },
});

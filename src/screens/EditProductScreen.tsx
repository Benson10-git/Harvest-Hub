import React, { useState } from "react";
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  Image, ScrollView, Alert, ActivityIndicator, StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as ImagePicker from "expo-image-picker";
import { supabase } from "../lib/supabase";
import { useNavigation } from "@react-navigation/native";
import { COLORS, SHADOW } from "../theme";

export default function EditProductScreen({ route }: any) {
  const { product } = route.params;
  const navigation  = useNavigation<any>();

  const [name,        setName]        = useState(product.name        || "");
  const [price,       setPrice]       = useState(String(product.price || ""));
  const [description, setDescription] = useState(product.description || "");
  const [stock,       setStock]       = useState(String(product.stock || ""));
  const [location,    setLocation]    = useState(product.location    || "");
  const [image,       setImage]       = useState<string|null>(null);
  const [loading,     setLoading]     = useState(false);
  const [focused,     setFocused]     = useState<string|null>(null);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ allowsEditing:true, quality:0.85 });
    if (!result.canceled) setImage(result.assets[0].uri);
  };

  const uploadImage = async () => {
    if (!image) return product.image;
    const fileName = `product_${Date.now()}.jpg`;
    const response = await fetch(image);
    const blob = await response.blob();
    await supabase.storage.from("products").upload(fileName, blob, { contentType:"image/jpeg" });
    const { data } = supabase.storage.from("products").getPublicUrl(fileName);
    return data.publicUrl;
  };

  const handleUpdate = async () => {
    if (!name || !price) { Alert.alert("Missing Fields", "Name and price are required."); return; }
    setLoading(true);
    const imageUrl = await uploadImage();
    const { error } = await supabase.from("products").update({
      name, price: parseFloat(price), description,
      stock: parseInt(stock)||0, location, image: imageUrl,
    }).eq("id", product.id);
    setLoading(false);
    if (error) { Alert.alert("Error", error.message); return; }
    Alert.alert("Updated ✓", "Product updated successfully!", [{ text:"OK", onPress:()=>navigation.goBack() }]);
  };

  const handleDelete = () => {
    Alert.alert("Delete Product", "This cannot be undone. Are you sure?", [
      { text:"Cancel", style:"cancel" },
      { text:"Delete", style:"destructive", onPress: async () => {
        await supabase.from("products").delete().eq("id", product.id);
        navigation.navigate("FarmerDashboard");
      }},
    ]);
  };

  const fields = [
    { key:"name",  label:"Product Name *", val:name,     set:setName,     kb:"default", placeholder:"Product name" },
    { key:"price", label:"Price (NLE) *",  val:price,    set:setPrice,    kb:"numeric", placeholder:"Price" },
    { key:"stock", label:"Stock Qty",      val:stock,    set:setStock,    kb:"numeric", placeholder:"Stock" },
    { key:"loc",   label:"Location",       val:location, set:setLocation, kb:"default", placeholder:"Location" },
  ];

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <LinearGradient colors={["#040E08","#071C0F","#0A2E1A"]} style={s.topBg} />

      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
          <Text style={s.backText}>‹</Text>
        </TouchableOpacity>
        <Text style={s.headerTitle}>Edit Product</Text>
        <TouchableOpacity style={s.deleteBtn} onPress={handleDelete}>
          <Text style={s.deleteBtnText}>Delete</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={s.body} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <TouchableOpacity onPress={pickImage} activeOpacity={0.85}>
          <Image source={{ uri: image || product.image }} style={s.preview} />
          <View style={s.changeOverlay}>
            <Text style={s.changeText}>📷  Tap to change photo</Text>
          </View>
        </TouchableOpacity>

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

        <View style={s.fieldWrap}>
          <Text style={s.fieldLabel}>Description</Text>
          <View style={[s.inputBox, { height:100 }, focused==="desc" && s.inputFocused]}>
            <TextInput
              style={[s.input, { height:100, textAlignVertical:"top", paddingTop:14 }]}
              placeholder="Describe your product…"
              placeholderTextColor="#A8C0B0"
              value={description} onChangeText={setDescription}
              multiline
              onFocus={()=>setFocused("desc")} onBlur={()=>setFocused(null)}
            />
          </View>
        </View>

        <TouchableOpacity onPress={handleUpdate} disabled={loading} style={s.saveWrap}>
          <LinearGradient colors={["#F5C542","#D4A017"]} style={s.saveBtn} start={{x:0,y:0}} end={{x:1,y:0}}>
            {loading ? <ActivityIndicator color={COLORS.textPrimary} /> : <Text style={s.saveText}>Save Changes</Text>}
          </LinearGradient>
        </TouchableOpacity>
        <View style={{ height:40 }} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex:1, backgroundColor:COLORS.offWhite },
  topBg: { position:"absolute", top:0, left:0, right:0, height:160 },
  header: { flexDirection:"row", justifyContent:"space-between", alignItems:"center", paddingTop:56, paddingHorizontal:20, paddingBottom:16 },
  backBtn: { width:44, height:44, borderRadius:22, backgroundColor:"rgba(255,255,255,0.1)", justifyContent:"center", alignItems:"center" },
  backText: { color:COLORS.gold, fontSize:30, marginTop:-3 },
  headerTitle: { color:COLORS.gold, fontWeight:"900", fontSize:18 },
  deleteBtn: { backgroundColor:"rgba(231,76,60,0.2)", paddingHorizontal:14, paddingVertical:7, borderRadius:20 },
  deleteBtnText: { color:"#FF6B6B", fontWeight:"700", fontSize:13 },
  body: { flex:1, backgroundColor:COLORS.white, borderTopLeftRadius:28, borderTopRightRadius:28, padding:24 },
  preview: { width:"100%", height:200, borderRadius:18, marginBottom:4 },
  changeOverlay: { backgroundColor:"rgba(7,28,15,0.5)", borderRadius:18, padding:12, alignItems:"center", marginBottom:20, marginTop:-50, marginHorizontal:0 },
  changeText: { color:"#fff", fontWeight:"700" },
  fieldWrap: { marginBottom:16 },
  fieldLabel: { fontWeight:"800", fontSize:13, color:COLORS.textPrimary, marginBottom:8 },
  inputBox: { backgroundColor:"#F2F7F4", borderRadius:16, paddingHorizontal:16, borderWidth:1.5, borderColor:"transparent" },
  inputFocused: { borderColor:COLORS.leaf, backgroundColor:"#EAF5EF" },
  input: { height:52, fontSize:15, color:COLORS.textPrimary },
  saveWrap: { borderRadius:30, overflow:"hidden", marginTop:10, ...SHADOW.gold },
  saveBtn: { padding:19, alignItems:"center" },
  saveText: { color:COLORS.textPrimary, fontWeight:"900", fontSize:16 },
});

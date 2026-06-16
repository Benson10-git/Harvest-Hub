import React, { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Image, ActivityIndicator, RefreshControl, StatusBar, ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import { useNavigation } from "@react-navigation/native";
import { COLORS, SHADOW, formatPrice } from "../theme";

export default function FarmerDashboardScreen() {
  const { user, profile, signOut } = useAuth();
  const displayName = profile?.full_name || user?.email?.split("@")[0] || "Farmer";
  const navigation = useNavigation<any>();
  const [products,   setProducts]   = useState<any[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    const { data } = await supabase.from("products").select("*").eq("farmer_id", user?.id).order("created_at", { ascending:false });
    setProducts(data || []);
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => { fetchData(); }, []);

  const totalValue = products.reduce((s, p) => s + parseFloat(p.price||0), 0);
  const totalStock = products.reduce((s, p) => s + (parseInt(p.stock)||0), 0);

  const stats = [
    { label:"Products",    val: products.length, icon:"📦", color:"#0A2E1A" },
    { label:"Total Stock", val: totalStock,       icon:"🌾", color:"#1B7A3E" },
    { label:"Listed Value",val: `NLE ${(totalValue/1000).toFixed(0)}k`, icon:"💰", color:"#D4A017" },
  ];

  const renderProduct = ({ item }: any) => (
    <TouchableOpacity
      style={s.productCard}
      onPress={() => navigation.navigate("EditProduct", { product: item })}
      activeOpacity={0.85}
    >
      <Image source={{ uri: item.image }} style={s.productImg} />
      <LinearGradient colors={["transparent","rgba(7,28,15,0.6)"]} style={s.productOverlay} />
      <View style={s.productInfo}>
        <View style={s.productCatTag}><Text style={s.productCatText}>{item.category}</Text></View>
        <Text style={s.productName} numberOfLines={1}>{item.name}</Text>
        <View style={s.productFooter}>
          <Text style={s.productPrice}>{formatPrice(item.price)}</Text>
          <Text style={s.productStock}>Stock: {item.stock || "—"}</Text>
        </View>
      </View>
      <TouchableOpacity style={s.editChip}>
        <Text style={s.editChipText}>✏️</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <LinearGradient colors={["#040E08","#071C0F","#0A2E1A"]} style={s.bg}>

        {/* HEADER */}
        <View style={s.header}>
          <View>
            <Text style={s.headerSub}>Dashboard 📊</Text>
            <Text style={s.headerName}>{displayName}</Text>
          </View>
          <View style={s.headerRight}>
            <TouchableOpacity style={s.iconBtn} onPress={() => navigation.navigate("Profile")}>
              <Text style={s.iconBtnText}>👤</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.iconBtn} onPress={signOut}>
              <Text style={s.iconBtnText}>🚪</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* STATS */}
        <View style={s.statsRow}>
          {stats.map((st, i) => (
            <View key={i} style={[s.statCard, { backgroundColor: st.color }]}>
              <Text style={s.statIcon}>{st.icon}</Text>
              <Text style={s.statVal}>{st.val}</Text>
              <Text style={s.statLabel}>{st.label}</Text>
            </View>
          ))}
        </View>

        {/* QUICK ACTIONS */}
        <View style={s.qaRow}>
          <TouchableOpacity style={s.qaBtn} onPress={() => navigation.navigate("AddProduct")}>
            <LinearGradient colors={["#F5C542","#D4A017"]} style={s.qaBtnGrad}>
              <Text style={s.qaBtnText}>➕  List New Product</Text>
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity style={s.qaBtn2} onPress={() => navigation.navigate("Home")}>
            <Text style={s.qaBtn2Text}>🏠  Marketplace</Text>
          </TouchableOpacity>
        </View>

        {/* PRODUCTS LIST */}
        <View style={s.productsSection}>
          <Text style={s.sectionTitle}>My Products ({products.length})</Text>
          {loading ? (
            <ActivityIndicator color={COLORS.gold} size="large" style={{ marginTop:40 }} />
          ) : (
            <FlatList
              data={products}
              renderItem={renderProduct}
              keyExtractor={(item) => item.id?.toString()}
              contentContainerStyle={s.listContent}
              showsVerticalScrollIndicator={false}
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} tintColor={COLORS.gold} />}
              ListEmptyComponent={
                <View style={s.empty}>
                  <Text style={s.emptyIcon}>🌾</Text>
                  <Text style={s.emptyText}>No products listed yet</Text>
                  <TouchableOpacity style={s.emptyBtn} onPress={() => navigation.navigate("AddProduct")}>
                    <Text style={s.emptyBtnText}>Add Your First Product</Text>
                  </TouchableOpacity>
                </View>
              }
            />
          )}
        </View>
      </LinearGradient>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex:1 },
  bg: { flex:1 },
  header: { flexDirection:"row", justifyContent:"space-between", alignItems:"flex-start", paddingTop:56, paddingHorizontal:20, paddingBottom:16 },
  headerSub: { color:COLORS.textLight, fontSize:13 },
  headerName: { color:COLORS.gold, fontWeight:"900", fontSize:20 },
  headerRight: { flexDirection:"row", gap:8 },
  iconBtn: { width:44, height:44, borderRadius:22, backgroundColor:"rgba(255,255,255,0.1)", justifyContent:"center", alignItems:"center" },
  iconBtnText: { fontSize:18 },

  statsRow: { flexDirection:"row", paddingHorizontal:20, gap:10, marginBottom:14 },
  statCard: { flex:1, borderRadius:18, padding:14, alignItems:"center", gap:4 },
  statIcon: { fontSize:24 },
  statVal: { color:COLORS.gold, fontWeight:"900", fontSize:18 },
  statLabel: { color:"rgba(207,232,207,0.8)", fontSize:11, fontWeight:"600" },

  qaRow: { flexDirection:"row", paddingHorizontal:20, gap:10, marginBottom:16 },
  qaBtn: { flex:1, borderRadius:16, overflow:"hidden", ...SHADOW.gold },
  qaBtnGrad: { padding:14, alignItems:"center" },
  qaBtnText: { color:COLORS.textPrimary, fontWeight:"900", fontSize:13 },
  qaBtn2: { flex:1, backgroundColor:"rgba(255,255,255,0.1)", borderRadius:16, padding:14, alignItems:"center", borderWidth:1, borderColor:"rgba(255,255,255,0.15)" },
  qaBtn2Text: { color:COLORS.gold, fontWeight:"700", fontSize:13 },

  productsSection: { flex:1, backgroundColor:COLORS.offWhite, borderTopLeftRadius:28, borderTopRightRadius:28, paddingTop:20 },
  sectionTitle: { color:COLORS.textPrimary, fontWeight:"900", fontSize:16, paddingHorizontal:20, marginBottom:12 },
  listContent: { paddingHorizontal:20, paddingBottom:30 },

  productCard: { height:130, borderRadius:18, marginBottom:12, overflow:"hidden", position:"relative", ...SHADOW.sm },
  productImg: { width:"100%", height:"100%" },
  productOverlay: { position:"absolute", top:0, left:0, right:0, bottom:0 },
  productInfo: { position:"absolute", bottom:0, left:0, right:0, padding:14 },
  productCatTag: { alignSelf:"flex-start", backgroundColor:"rgba(245,197,66,0.9)", paddingHorizontal:8, paddingVertical:3, borderRadius:10, marginBottom:4 },
  productCatText: { color:COLORS.textPrimary, fontSize:9, fontWeight:"800" },
  productName: { color:"#fff", fontWeight:"900", fontSize:16, marginBottom:4 },
  productFooter: { flexDirection:"row", justifyContent:"space-between" },
  productPrice: { color:COLORS.gold, fontWeight:"800", fontSize:14 },
  productStock: { color:"rgba(255,255,255,0.7)", fontSize:12 },
  editChip: { position:"absolute", top:12, right:12, width:36, height:36, borderRadius:18, backgroundColor:"rgba(255,255,255,0.25)", justifyContent:"center", alignItems:"center" },
  editChipText: { fontSize:16 },

  empty: { alignItems:"center", paddingTop:50 },
  emptyIcon: { fontSize:60 },
  emptyText: { color:COLORS.textSecondary, fontSize:16, marginTop:12, marginBottom:20 },
  emptyBtn: { backgroundColor:COLORS.forestMid, paddingHorizontal:24, paddingVertical:14, borderRadius:25 },
  emptyBtnText: { color:COLORS.gold, fontWeight:"800" },
});

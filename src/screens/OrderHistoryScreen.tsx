import React, { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ActivityIndicator, StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import { useNavigation } from "@react-navigation/native";
import { COLORS, SHADOW, formatPrice } from "../theme";

const STATUS_CONFIG: any = {
  confirmed: { color:"#27AE60", bg:"#E8F8EE", label:"Confirmed" },
  pending:   { color:"#F39C12", bg:"#FEF5E7", label:"Pending"   },
  delivered: { color:"#2980B9", bg:"#EBF5FB", label:"Delivered" },
  cancelled: { color:"#E74C3C", bg:"#FDEDEC", label:"Cancelled" },
};

export default function OrderHistoryScreen() {
  const { user } = useAuth();
  const navigation = useNavigation<any>();
  const [orders, setOrders]   = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("orders").select("*").eq("user_id", user?.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => { setOrders(data || []); setLoading(false); });
  }, []);

  const renderOrder = ({ item }: any) => {
    const items  = JSON.parse(item.items || "[]");
    const status = STATUS_CONFIG[item.status] || STATUS_CONFIG.confirmed;
    return (
      <View style={s.card}>
        <View style={s.cardHeader}>
          <View>
            <Text style={s.orderId}>Order #{item.id?.slice(-6).toUpperCase()}</Text>
            <Text style={s.orderDate}>
              {new Date(item.created_at).toLocaleDateString("en-SL", { day:"numeric", month:"short", year:"numeric" })}
            </Text>
          </View>
          <View style={[s.statusBadge, { backgroundColor: status.bg }]}>
            <Text style={[s.statusText, { color: status.color }]}>{status.label}</Text>
          </View>
        </View>
        <View style={s.divider} />
        {items.slice(0,3).map((i: any, idx: number) => (
          <Text key={idx} style={s.itemRow}>• {i.name} ×{i.quantity}</Text>
        ))}
        {items.length > 3 && <Text style={s.moreText}>+{items.length-3} more items</Text>}
        <View style={s.cardFooter}>
          <View>
            <Text style={s.payMethod}>💳 {item.payment_method?.replace(/_/g," ")}</Text>
            <Text style={s.addr} numberOfLines={1}>📍 {item.address}</Text>
          </View>
          <Text style={s.total}>{formatPrice(item.total)}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <LinearGradient colors={["#040E08","#071C0F","#0A2E1A"]} style={s.topBg} />
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
          <Text style={s.backText}>‹</Text>
        </TouchableOpacity>
        <Text style={s.title}>My Orders</Text>
        <View style={{ width:44 }} />
      </View>
      {loading ? (
        <ActivityIndicator color={COLORS.gold} size="large" style={{ marginTop:60 }} />
      ) : orders.length === 0 ? (
        <View style={s.empty}>
          <Text style={s.emptyIcon}>📦</Text>
          <Text style={s.emptyTitle}>No orders yet</Text>
          <Text style={s.emptySub}>Your completed orders will appear here</Text>
          <TouchableOpacity style={s.shopWrap} onPress={() => navigation.navigate("Home")}>
            <LinearGradient colors={["#F5C542","#D4A017"]} style={s.shopBtn}>
              <Text style={s.shopBtnText}>Shop Now →</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={orders}
          renderItem={renderOrder}
          keyExtractor={(item) => item.id}
          contentContainerStyle={s.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex:1, backgroundColor:COLORS.offWhite },
  topBg: { position:"absolute", top:0, left:0, right:0, height:180 },
  header: { flexDirection:"row", justifyContent:"space-between", alignItems:"center", paddingTop:56, paddingHorizontal:20, paddingBottom:20 },
  backBtn: { width:44, height:44, borderRadius:22, backgroundColor:"rgba(255,255,255,0.1)", justifyContent:"center", alignItems:"center" },
  backText: { color:COLORS.gold, fontSize:30, marginTop:-3 },
  title: { color:COLORS.gold, fontWeight:"900", fontSize:18 },
  list: { padding:20 },
  card: { backgroundColor:COLORS.white, borderRadius:20, padding:18, marginBottom:14, ...SHADOW.sm },
  cardHeader: { flexDirection:"row", justifyContent:"space-between", alignItems:"flex-start" },
  orderId: { fontWeight:"900", color:COLORS.textPrimary, fontSize:15 },
  orderDate: { color:COLORS.textMuted, fontSize:12, marginTop:3 },
  statusBadge: { paddingHorizontal:12, paddingVertical:5, borderRadius:20 },
  statusText: { fontSize:12, fontWeight:"800" },
  divider: { height:1, backgroundColor:"#F0F5F2", marginVertical:12 },
  itemRow: { color:COLORS.textSecondary, fontSize:13, marginBottom:4 },
  moreText: { color:COLORS.textMuted, fontSize:12, marginTop:2, fontStyle:"italic" },
  cardFooter: { flexDirection:"row", justifyContent:"space-between", alignItems:"flex-end", marginTop:12, paddingTop:12, borderTopWidth:1, borderTopColor:"#F0F5F2" },
  payMethod: { color:COLORS.textSecondary, fontSize:12, textTransform:"capitalize", marginBottom:2 },
  addr: { color:COLORS.textMuted, fontSize:11, maxWidth:200 },
  total: { color:COLORS.forestMid, fontWeight:"900", fontSize:18 },
  empty: { flex:1, alignItems:"center", justifyContent:"center", padding:30 },
  emptyIcon: { fontSize:70 },
  emptyTitle: { color:COLORS.textPrimary, fontWeight:"900", fontSize:22, marginTop:16 },
  emptySub: { color:COLORS.textSecondary, textAlign:"center", marginTop:8, marginBottom:28, lineHeight:22 },
  shopWrap: { borderRadius:30, overflow:"hidden", ...SHADOW.gold },
  shopBtn: { paddingHorizontal:32, paddingVertical:16 },
  shopBtnText: { color:COLORS.textPrimary, fontWeight:"900", fontSize:16 },
});

import React, { useRef } from "react";
import {
  View, Text, StyleSheet, ScrollView, Image,
  TouchableOpacity, StatusBar, Animated,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useCart } from "../context/CartContext";
import { useNavigation } from "@react-navigation/native";
import { COLORS, SHADOW, formatPrice } from "../theme";
import { PRODUCT_IMAGES } from "../data/products";

export default function CartScreen() {
  const { cart, removeFromCart, updateQuantity, clearCart, cartTotal, cartCount } = useCart();
  const navigation = useNavigation<any>();

  if (cart.length === 0) {
    return (
      <View style={s.emptyRoot}>
        <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
        <LinearGradient colors={["#040E08","#071C0F","#0A2E1A"]} style={s.emptyBg}>
          <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
            <Text style={s.backText}>‹</Text>
          </TouchableOpacity>
          <View style={s.emptyCenter}>
            <Text style={s.emptyEmoji}>🛒</Text>
            <Text style={s.emptyTitle}>Your cart is empty</Text>
            <Text style={s.emptySub}>Browse products and add them to start shopping</Text>
            <TouchableOpacity style={s.shopWrap} onPress={() => navigation.navigate("Home")}>
              <LinearGradient colors={["#F5C542","#D4A017"]} style={s.shopBtn}>
                <Text style={s.shopBtnText}>Browse Products →</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </View>
    );
  }

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <LinearGradient colors={["#040E08","#071C0F","#0A2E1A"]} style={s.topBg} />

      {/* HEADER */}
      <View style={s.header}>
        <TouchableOpacity style={s.backBtn2} onPress={() => navigation.goBack()}>
          <Text style={s.backText}>‹</Text>
        </TouchableOpacity>
        <View>
          <Text style={s.title}>My Cart</Text>
          <Text style={s.subtitle}>{cartCount} item{cartCount !== 1 ? "s" : ""}</Text>
        </View>
        <TouchableOpacity onPress={clearCart} style={s.clearBtn}>
          <Text style={s.clearText}>Clear</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={s.list} showsVerticalScrollIndicator={false}>
        {/* CART ITEMS */}
        {cart.map((item: any) => (
          <View key={item.id} style={s.cartCard}>
            <Image source={item.imageKey && PRODUCT_IMAGES[item.imageKey] ? PRODUCT_IMAGES[item.imageKey] : { uri: item.image }} style={s.itemImg} />
            <View style={s.itemInfo}>
              <Text style={s.itemName} numberOfLines={1}>{item.name}</Text>
              <Text style={s.itemPrice}>{formatPrice(item.price)}</Text>
              <View style={s.qtyRow}>
                <TouchableOpacity style={s.qtyBtn} onPress={() => updateQuantity(item.id, item.quantity - 1)}>
                  <Text style={s.qtyBtnText}>−</Text>
                </TouchableOpacity>
                <Text style={s.qtyNum}>{item.quantity}</Text>
                <TouchableOpacity style={s.qtyBtn} onPress={() => updateQuantity(item.id, item.quantity + 1)}>
                  <Text style={s.qtyBtnText}>+</Text>
                </TouchableOpacity>
                <Text style={s.lineTotal}>{formatPrice(parseFloat(item.price) * item.quantity)}</Text>
              </View>
            </View>
            <TouchableOpacity style={s.removeBtn} onPress={() => removeFromCart(item.id)}>
              <Text style={s.removeIcon}>✕</Text>
            </TouchableOpacity>
          </View>
        ))}

        {/* ORDER SUMMARY */}
        <View style={s.summaryCard}>
          <Text style={s.summaryTitle}>Order Summary</Text>
          {[
            { label:`Subtotal (${cartCount} items)`, val: formatPrice(cartTotal) },
            { label:"Delivery Fee",                  val: "NLE 5,000" },
          ].map((row, i) => (
            <View key={i} style={s.summaryRow}>
              <Text style={s.summaryLabel}>{row.label}</Text>
              <Text style={s.summaryVal}>{row.val}</Text>
            </View>
          ))}
          <View style={s.summaryDivider} />
          <View style={s.summaryRow}>
            <Text style={s.totalLabel}>Total</Text>
            <Text style={s.totalVal}>{formatPrice(cartTotal + 5000)}</Text>
          </View>
        </View>
        <View style={{ height:120 }} />
      </ScrollView>

      {/* CHECKOUT BAR */}
      <View style={s.checkoutBar}>
        <View style={s.checkoutLeft}>
          <Text style={s.checkoutLabel}>Total Amount</Text>
          <Text style={s.checkoutTotal}>{formatPrice(cartTotal + 5000)}</Text>
        </View>
        <TouchableOpacity style={s.checkoutWrap} onPress={() => navigation.navigate("Checkout")}>
          <LinearGradient colors={["#F5C542","#D4A017"]} style={s.checkoutBtn} start={{x:0,y:0}} end={{x:1,y:0}}>
            <Text style={s.checkoutBtnText}>Checkout →</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  emptyRoot: { flex:1 },
  emptyBg: { flex:1 },
  backBtn: { position:"absolute", top:56, left:20, width:44, height:44, borderRadius:22, backgroundColor:"rgba(255,255,255,0.1)", justifyContent:"center", alignItems:"center" },
  backText: { color:COLORS.gold, fontSize:30, marginTop:-3 },
  emptyCenter: { flex:1, justifyContent:"center", alignItems:"center", padding:30 },
  emptyEmoji: { fontSize:80 },
  emptyTitle: { color:COLORS.gold, fontWeight:"900", fontSize:24, marginTop:20 },
  emptySub: { color:COLORS.textLight, textAlign:"center", marginTop:8, lineHeight:22, marginBottom:32 },
  shopWrap: { borderRadius:30, overflow:"hidden", ...SHADOW.gold },
  shopBtn: { paddingHorizontal:32, paddingVertical:16 },
  shopBtnText: { color:COLORS.textPrimary, fontWeight:"900", fontSize:16 },

  root: { flex:1, backgroundColor:COLORS.offWhite },
  topBg: { position:"absolute", top:0, left:0, right:0, height:180 },
  header: { flexDirection:"row", alignItems:"center", justifyContent:"space-between", paddingTop:56, paddingHorizontal:20, paddingBottom:20 },
  backBtn2: { width:44, height:44, borderRadius:22, backgroundColor:"rgba(255,255,255,0.1)", justifyContent:"center", alignItems:"center" },
  title: { color:COLORS.gold, fontWeight:"900", fontSize:20 },
  subtitle: { color:COLORS.textLight, fontSize:13 },
  clearBtn: { backgroundColor:"rgba(231,76,60,0.2)", paddingHorizontal:14, paddingVertical:7, borderRadius:20 },
  clearText: { color:"#FF6B6B", fontWeight:"700", fontSize:13 },

  list: { flex:1, paddingHorizontal:20, paddingTop:10 },

  cartCard: { flexDirection:"row", backgroundColor:COLORS.white, borderRadius:18, marginBottom:12, overflow:"hidden", ...SHADOW.sm },
  itemImg: { width:90, height:90 },
  itemInfo: { flex:1, padding:12 },
  itemName: { fontWeight:"800", color:COLORS.textPrimary, fontSize:14, marginBottom:3 },
  itemPrice: { color:COLORS.textSecondary, fontSize:12, marginBottom:8 },
  qtyRow: { flexDirection:"row", alignItems:"center", gap:10 },
  qtyBtn: { width:28, height:28, borderRadius:14, backgroundColor:COLORS.forestMid, justifyContent:"center", alignItems:"center" },
  qtyBtnText: { color:COLORS.gold, fontSize:18, fontWeight:"900", lineHeight:20 },
  qtyNum: { fontWeight:"900", color:COLORS.textPrimary, fontSize:16, minWidth:24, textAlign:"center" },
  lineTotal: { marginLeft:"auto", color:COLORS.forestMid, fontWeight:"800", fontSize:13 },
  removeBtn: { justifyContent:"center", paddingHorizontal:14 },
  removeIcon: { color:"#CCC", fontSize:16 },

  summaryCard: { backgroundColor:COLORS.white, borderRadius:20, padding:20, marginTop:4, ...SHADOW.sm },
  summaryTitle: { fontWeight:"900", color:COLORS.textPrimary, fontSize:16, marginBottom:16 },
  summaryRow: { flexDirection:"row", justifyContent:"space-between", marginBottom:10 },
  summaryLabel: { color:COLORS.textSecondary, fontSize:14 },
  summaryVal: { color:COLORS.textPrimary, fontWeight:"700", fontSize:14 },
  summaryDivider: { height:1, backgroundColor:"#EEF2EE", marginVertical:10 },
  totalLabel: { color:COLORS.textPrimary, fontWeight:"900", fontSize:17 },
  totalVal: { color:COLORS.forestMid, fontWeight:"900", fontSize:19 },

  checkoutBar: {
    position:"absolute", bottom:0, left:0, right:0,
    flexDirection:"row", alignItems:"center", justifyContent:"space-between",
    backgroundColor:"rgba(255,255,255,0.97)", padding:20, paddingBottom:36,
    borderTopWidth:1, borderTopColor:"#EEF2EE", ...SHADOW.lg,
  },
  checkoutLeft: {},
  checkoutLabel: { color:COLORS.textMuted, fontSize:12 },
  checkoutTotal: { color:COLORS.textPrimary, fontWeight:"900", fontSize:22 },
  checkoutWrap: { borderRadius:28, overflow:"hidden", ...SHADOW.gold },
  checkoutBtn: { paddingHorizontal:28, paddingVertical:16 },
  checkoutBtnText: { color:COLORS.textPrimary, fontWeight:"900", fontSize:15 },
});

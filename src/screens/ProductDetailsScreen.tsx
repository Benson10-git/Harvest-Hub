import React, { useState, useRef } from "react";
import {
  View, Text, StyleSheet, Image, ScrollView,
  TouchableOpacity, Alert, StatusBar, Animated, Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { COLORS, SHADOW, formatPrice } from "../theme";
import { PRODUCT_IMAGES } from "../data/products";

const { width } = Dimensions.get("window");

const resolveImage = (item: any) => {
  if (item.imageKey && PRODUCT_IMAGES[item.imageKey]) return PRODUCT_IMAGES[item.imageKey];
  if (item.image) return { uri: item.image };
  return require("../../assets/images/logo.png");
};

export default function ProductDetailsScreen({ route }: any) {
  const { product } = route.params;
  const navigation  = useNavigation<any>();
  const { addToCart, cart } = useCart();
  const { profile } = useAuth();
  const [qty, setQty] = useState(1);
  const scaleQty = useRef(new Animated.Value(1)).current;

  const isFarmer = profile?.role === "farmer";
  const inCart   = cart.find((i: any) => i.id === product.id);

  const bumpQty = () => {
    Animated.sequence([
      Animated.spring(scaleQty, { toValue:1.4, tension:300, friction:5, useNativeDriver:true }),
      Animated.spring(scaleQty, { toValue:1,   tension:300, friction:5, useNativeDriver:true }),
    ]).start();
  };

  const handleAddToCart = () => {
    for (let i = 0; i < qty; i++) {
      addToCart({ id:product.id, name:product.name, price:product.price, image:product.image });
    }
    Alert.alert("Added to Cart ✓", `${qty}× ${product.name} added!`);
  };

  const handleBuyNow = () => { handleAddToCart(); navigation.navigate("Checkout"); };

  const infoItems = [
    { icon:"🚚", title:"Fast Delivery",   sub:"2–3 business days" },
    { icon:"🔒", title:"Secure Payment",  sub:"Orange Money & more" },
    { icon:"✅", title:"Farm Fresh",       sub:"Quality guaranteed" },
  ];

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* HERO IMAGE */}
        <View style={s.imgWrap}>
          <Image source={resolveImage(product)} style={s.img} resizeMode="cover" />
          <LinearGradient colors={["rgba(7,28,15,0.55)","transparent","rgba(7,28,15,0.2)"]} style={s.imgGrad} />

          <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
            <Text style={s.backText}>‹</Text>
          </TouchableOpacity>

          <View style={s.catPill}>
            <Text style={s.catPillText}>{product.category || "Produce"}</Text>
          </View>

          {/* Price badge floating on image */}
          <View style={s.priceBadge}>
            <Text style={s.priceBadgeText}>{formatPrice(product.price)}</Text>
          </View>
        </View>

        {/* CONTENT CARD */}
        <View style={s.content}>
          <Text style={s.name}>{product.name}</Text>

          {/* STOCK */}
          <View style={s.stockRow}>
            <View style={s.stockBadge}>
              <View style={s.stockDot} />
              <Text style={s.stockText}>In Stock{product.stock ? ` (${product.stock} available)` : ""}</Text>
            </View>
            <View style={s.ratingPill}>
              <Text style={s.ratingText}>⭐ 4.8</Text>
            </View>
          </View>

          {/* FARMER CARD */}
          <View style={s.farmerCard}>
            <LinearGradient colors={["#EAF5EE","#D5EDDE"]} style={s.farmerGrad}>
              <View style={s.farmerAvatar}>
                <Text style={s.farmerAvatarText}>{product.farmer_name?.charAt(0) || "F"}</Text>
              </View>
              <View style={{ flex:1 }}>
                <Text style={s.farmerName}>{product.farmer_name || "Local Farmer"}</Text>
                <Text style={s.farmerLoc}>📍 {product.location || "Sierra Leone"}</Text>
              </View>
              <View style={s.verifiedBadge}>
                <Text style={s.verifiedText}>✓ Verified</Text>
              </View>
            </LinearGradient>
          </View>

          {/* DESCRIPTION */}
          <Text style={s.sectionLabel}>About this product</Text>
          <Text style={s.desc}>{product.description || "Fresh, locally sourced produce from Sierra Leone's farms. Organically grown with care and delivered fresh."}</Text>

          {/* INFO ITEMS */}
          <View style={s.infoRow}>
            {infoItems.map((item, i) => (
              <View key={i} style={s.infoCard}>
                <Text style={s.infoIcon}>{item.icon}</Text>
                <Text style={s.infoTitle}>{item.title}</Text>
                <Text style={s.infoSub}>{item.sub}</Text>
              </View>
            ))}
          </View>

          {/* QUANTITY */}
          {!isFarmer && (
            <>
              <Text style={s.sectionLabel}>Quantity</Text>
              <View style={s.qtyRow}>
                <TouchableOpacity style={s.qtyBtn} onPress={() => { setQty(Math.max(1, qty-1)); bumpQty(); }}>
                  <Text style={s.qtyBtnText}>−</Text>
                </TouchableOpacity>
                <Animated.Text style={[s.qtyVal, { transform:[{scale: scaleQty}] }]}>{qty}</Animated.Text>
                <TouchableOpacity style={s.qtyBtn} onPress={() => { setQty(qty+1); bumpQty(); }}>
                  <Text style={s.qtyBtnText}>+</Text>
                </TouchableOpacity>
                <View style={s.qtyTotal}>
                  <Text style={s.qtyTotalLabel}>Total</Text>
                  <Text style={s.qtyTotalVal}>{formatPrice(parseFloat(product.price) * qty)}</Text>
                </View>
              </View>
            </>
          )}

          <View style={{ height:100 }} />
        </View>
      </ScrollView>

      {/* BOTTOM BAR */}
      {!isFarmer ? (
        <View style={s.bottomBar}>
          <TouchableOpacity style={s.cartBtnBottom} onPress={handleAddToCart}>
            <Text style={s.cartBtnText}>🛒  Add to Cart</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.buyNowWrap} onPress={handleBuyNow}>
            <LinearGradient colors={["#F5C542","#D4A017"]} style={s.buyNow} start={{x:0,y:0}} end={{x:1,y:0}}>
              <Text style={s.buyNowText}>Buy Now</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={s.bottomBar}>
          <TouchableOpacity
            style={s.buyNowWrap}
            onPress={() => navigation.navigate("EditProduct", { product })}
          >
            <LinearGradient colors={["#F5C542","#D4A017"]} style={[s.buyNow, { flex:1 }]} start={{x:0,y:0}} end={{x:1,y:0}}>
              <Text style={s.buyNowText}>✏️  Edit this Product</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex:1, backgroundColor:COLORS.white },
  imgWrap: { position:"relative", height:360 },
  img: { width:"100%", height:"100%" },
  imgGrad: { position:"absolute", top:0, left:0, right:0, bottom:0 },
  backBtn: {
    position:"absolute", top:56, left:20,
    width:44, height:44, borderRadius:22,
    backgroundColor:"rgba(7,28,15,0.6)",
    justifyContent:"center", alignItems:"center",
  },
  backText: { color:COLORS.gold, fontSize:30, marginTop:-3 },
  catPill: {
    position:"absolute", top:60, right:20,
    backgroundColor:COLORS.gold,
    paddingHorizontal:14, paddingVertical:6, borderRadius:20,
  },
  catPillText: { color:COLORS.textPrimary, fontWeight:"800", fontSize:12 },
  priceBadge: {
    position:"absolute", bottom:20, left:20,
    backgroundColor:"rgba(7,28,15,0.85)",
    paddingHorizontal:16, paddingVertical:8, borderRadius:20,
    borderWidth:1, borderColor:"rgba(245,197,66,0.4)",
  },
  priceBadgeText: { color:COLORS.gold, fontWeight:"900", fontSize:18 },

  content: { padding:24, paddingTop:20 },
  name: { fontSize:28, fontWeight:"900", color:COLORS.textPrimary, marginBottom:14 },

  stockRow: { flexDirection:"row", justifyContent:"space-between", alignItems:"center", marginBottom:18 },
  stockBadge: { flexDirection:"row", alignItems:"center", gap:8, backgroundColor:COLORS.mist, paddingHorizontal:12, paddingVertical:7, borderRadius:20 },
  stockDot: { width:8, height:8, borderRadius:4, backgroundColor:COLORS.success },
  stockText: { color:COLORS.textSecondary, fontSize:13, fontWeight:"600" },
  ratingPill: { backgroundColor:"#FFF9E6", paddingHorizontal:12, paddingVertical:7, borderRadius:20 },
  ratingText: { color:"#D4A017", fontWeight:"700", fontSize:13 },

  farmerCard: { borderRadius:18, overflow:"hidden", marginBottom:22, ...SHADOW.sm },
  farmerGrad: { flexDirection:"row", alignItems:"center", padding:16, gap:14 },
  farmerAvatar: { width:44, height:44, borderRadius:22, backgroundColor:COLORS.forestMid, justifyContent:"center", alignItems:"center" },
  farmerAvatarText: { color:COLORS.gold, fontWeight:"900", fontSize:18 },
  farmerName: { fontWeight:"800", color:COLORS.textPrimary, fontSize:15 },
  farmerLoc: { color:COLORS.textSecondary, fontSize:13, marginTop:2 },
  verifiedBadge: { backgroundColor:"rgba(39,174,96,0.15)", paddingHorizontal:10, paddingVertical:5, borderRadius:12 },
  verifiedText: { color:COLORS.success, fontWeight:"700", fontSize:12 },

  sectionLabel: { fontWeight:"800", color:COLORS.textPrimary, fontSize:16, marginBottom:10 },
  desc: { color:"#5A7A65", lineHeight:24, marginBottom:22, fontSize:14 },

  infoRow: { flexDirection:"row", gap:10, marginBottom:24 },
  infoCard: { flex:1, backgroundColor:COLORS.mist, borderRadius:16, padding:14, alignItems:"center", gap:4 },
  infoIcon: { fontSize:24 },
  infoTitle: { fontWeight:"800", color:COLORS.textPrimary, fontSize:11, textAlign:"center" },
  infoSub: { color:COLORS.textSecondary, fontSize:10, textAlign:"center" },

  qtyRow: { flexDirection:"row", alignItems:"center", gap:16, marginBottom:24 },
  qtyBtn: {
    width:44, height:44, borderRadius:22,
    backgroundColor:COLORS.forestMid,
    justifyContent:"center", alignItems:"center",
    ...SHADOW.green,
  },
  qtyBtnText: { color:COLORS.gold, fontSize:24, fontWeight:"900", lineHeight:28 },
  qtyVal: { fontSize:26, fontWeight:"900", color:COLORS.textPrimary, minWidth:36, textAlign:"center" },
  qtyTotal: { marginLeft:"auto", alignItems:"flex-end" },
  qtyTotalLabel: { color:COLORS.textMuted, fontSize:11 },
  qtyTotalVal: { color:COLORS.forestMid, fontWeight:"900", fontSize:18 },

  bottomBar: {
    position:"absolute", bottom:0, left:0, right:0,
    flexDirection:"row", padding:20, paddingBottom:36,
    backgroundColor:"rgba(255,255,255,0.97)",
    borderTopWidth:1, borderTopColor:"#E8EFE9",
    gap:12, ...SHADOW.lg,
  },
  cartBtnBottom: {
    flex:1, borderWidth:2, borderColor:COLORS.forestMid,
    padding:16, borderRadius:30, alignItems:"center",
  },
  cartBtnText: { color:COLORS.textPrimary, fontWeight:"800", fontSize:15 },
  buyNowWrap: { flex:1, borderRadius:30, overflow:"hidden", ...SHADOW.gold },
  buyNow: { padding:16, alignItems:"center" },
  buyNowText: { color:COLORS.textPrimary, fontWeight:"900", fontSize:15 },
});

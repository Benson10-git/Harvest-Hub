import React, { useEffect, useState, useCallback, useRef } from "react";
import {
  View, Text, StyleSheet, FlatList, Image, TouchableOpacity,
  TextInput, RefreshControl, StatusBar, ScrollView,
  Animated, Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { supabase } from "../lib/supabase";
import { useNavigation } from "@react-navigation/native";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { COLORS, SHADOW, formatPrice } from "../theme";
import { LOCAL_PRODUCTS, PRODUCT_IMAGES } from "../data/products";

const { width } = Dimensions.get("window");
const CARD_W = (width - 40 - 12) / 2;

const CATEGORIES = [
  { id:"All",        label:"All",       icon:"🌿" },
  { id:"Vegetables", label:"Veggies",   icon:"🥦" },
  { id:"Fruits",     label:"Fruits",    icon:"🍎" },
  { id:"Grains",     label:"Grains",    icon:"🌾" },
  { id:"Livestock",  label:"Livestock", icon:"🐄" },
  { id:"Dairy",      label:"Dairy",     icon:"🥛" },
];

// Resolve image: local imageKey first, then uri fallback
const resolveImage = (item: any) => {
  if (item.imageKey && PRODUCT_IMAGES[item.imageKey]) {
    return PRODUCT_IMAGES[item.imageKey];
  }
  if (item.image) return { uri: item.image };
  return require("../../assets/images/logo.png");
};

// ─── PRODUCT CARD ────────────────────────────────────────────────────────────
const ProductCard = ({ item, onPress, onAddCart }: any) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const pressIn  = () => Animated.spring(scaleAnim, { toValue: 0.95, useNativeDriver: true, tension: 200, friction: 10 }).start();
  const pressOut = () => Animated.spring(scaleAnim, { toValue: 1,    useNativeDriver: true, tension: 200, friction: 10 }).start();

  const imgSrc = resolveImage(item);

  return (
    <Animated.View style={[s.card, { transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity onPress={onPress} onPressIn={pressIn} onPressOut={pressOut} activeOpacity={1}>
        <View style={s.cardImgWrap}>
          <Image source={imgSrc} style={s.cardImg} resizeMode="cover" />
          <LinearGradient colors={["transparent", "rgba(7,28,15,0.72)"]} style={s.cardImgOverlay} />
          <View style={s.categoryTag}>
            <Text style={s.categoryTagText}>{item.category}</Text>
          </View>
          {item.stock > 0 && item.stock < 10 && (
            <View style={s.lowStockTag}>
              <Text style={s.lowStockText}>Only {item.stock} left!</Text>
            </View>
          )}
          {item.stock === 0 && (
            <View style={[s.lowStockTag, { backgroundColor: "#555" }]}>
              <Text style={s.lowStockText}>Out of Stock</Text>
            </View>
          )}
          {/* Location badge */}
          <View style={s.locationBadge}>
            <Text style={s.locationText}>📍 {item.location}</Text>
          </View>
        </View>
        <View style={s.cardBody}>
          <Text style={s.cardName} numberOfLines={2}>{item.name}</Text>
          <Text style={s.cardFarmer} numberOfLines={1}>🌾 {item.farmer_name || "Local Farmer"}</Text>
          <View style={s.cardFooter}>
            <Text style={s.cardPrice}>{formatPrice(item.price)}</Text>
            <TouchableOpacity
              style={[s.addToCartBtn, item.stock === 0 && { backgroundColor: "#CCC" }]}
              onPress={onAddCart}
              disabled={item.stock === 0}
            >
              <Text style={s.addToCartIcon}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

// ─── SECTION HEADER ──────────────────────────────────────────────────────────
const SectionHeader = ({ category }: { category: string }) => {
  const icons: Record<string, string> = {
    Vegetables: "🥦", Fruits: "🍎", Grains: "🌾",
    Livestock: "🐄", Dairy: "🥛",
  };
  return (
    <View style={s.sectionHeaderRow}>
      <Text style={s.sectionHeaderIcon}>{icons[category] || "🌿"}</Text>
      <Text style={s.sectionHeaderTitle}>{category}</Text>
    </View>
  );
};

// ─── HOME SCREEN ─────────────────────────────────────────────────────────────
export default function HomeScreen() {
  const navigation   = useNavigation<any>();
  const { addToCart, cartCount } = useCart();
  const { profile, user, signOut } = useAuth();

  const [products,    setProducts]    = useState<any[]>([]);
  const [filtered,    setFiltered]    = useState<any[]>([]);
  const [loading,     setLoading]     = useState(true);
  const [refreshing,  setRefreshing]  = useState(false);
  const [search,      setSearch]      = useState("");
  const [selectedCat, setSelectedCat] = useState("All");

  const headerY    = useRef(new Animated.Value(-80)).current;
  const headerOp   = useRef(new Animated.Value(0)).current;
  const cartBounce = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(headerY,  { toValue: 0, tension: 60, friction: 9, useNativeDriver: true }),
      Animated.timing(headerOp, { toValue: 1, duration: 500, useNativeDriver: true }),
    ]).start();
  }, []);

  const bounceCart = () => {
    Animated.sequence([
      Animated.spring(cartBounce, { toValue: 1.35, tension: 300, friction: 5, useNativeDriver: true }),
      Animated.spring(cartBounce, { toValue: 1,    tension: 300, friction: 5, useNativeDriver: true }),
    ]).start();
  };

  const fetchProducts = async () => {
    try {
      const { data } = await supabase.from("products").select("*").order("created_at", { ascending: false });
      // Merge DB products (farmers' uploads) + LOCAL_PRODUCTS (our built-in catalog)
      const dbItems = (data || []).map((p: any) => ({ ...p, isDB: true }));
      const combined = [...dbItems, ...LOCAL_PRODUCTS];
      setProducts(combined);
      setFiltered(combined);
    } catch {
      setProducts(LOCAL_PRODUCTS);
      setFiltered(LOCAL_PRODUCTS);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  useEffect(() => {
    let res = products;
    if (selectedCat !== "All") res = res.filter(p => p.category === selectedCat);
    if (search.trim())          res = res.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
    setFiltered(res);
  }, [search, selectedCat, products]);

  const onRefresh = useCallback(() => { setRefreshing(true); fetchProducts(); }, []);
  const isFarmer  = profile?.role === "farmer";

  const handleAddToCart = (item: any) => {
    addToCart({
      id: item.id, name: item.name, price: item.price,
      image: item.imageKey
        ? `local:${item.imageKey}`
        : (item.image || ""),
      imageKey: item.imageKey,
    });
    bounceCart();
  };

  // Group filtered products by category when showing All
  const groupedByCategory = () => {
    if (selectedCat !== "All" || search.trim()) return null;
    const order = ["Vegetables", "Fruits", "Grains", "Livestock", "Dairy"];
    const groups: { category: string; items: any[] }[] = [];
    order.forEach(cat => {
      const items = filtered.filter(p => p.category === cat);
      if (items.length > 0) groups.push({ category: cat, items });
    });
    return groups;
  };

  const groups = groupedByCategory();

  const renderProduct = ({ item }: any) => (
    <ProductCard
      item={item}
      onPress={() => navigation.navigate("ProductDetails", { product: { ...item, imageKey: item.imageKey } })}
      onAddCart={() => handleAddToCart(item)}
    />
  );

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <LinearGradient colors={["#040E08", "#071C0F", "#0A2E1A"]} style={s.topBg} />

      {/* HEADER */}
      <Animated.View style={[s.header, { opacity: headerOp, transform: [{ translateY: headerY }] }]}>
        <View style={s.headerLeft}>
          <View style={s.avatarCircle}>
            <Text style={s.avatarText}>
              {profile?.full_name?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || "?"}
            </Text>
          </View>
          <View>
            <Text style={s.greetLabel}>Good day 👋</Text>
            <Text style={s.greetName} numberOfLines={1}>
              {profile?.full_name?.split(" ")[0] || user?.email?.split("@")[0] || "Welcome"}
            </Text>
          </View>
        </View>
        <View style={s.headerRight}>
          <Animated.View style={{ transform: [{ scale: cartBounce }] }}>
            <TouchableOpacity style={s.iconBtn} onPress={() => navigation.navigate("Cart")}>
              <Text style={s.iconBtnText}>🛒</Text>
              {cartCount > 0 && (
                <View style={s.cartBadge}><Text style={s.cartBadgeText}>{cartCount}</Text></View>
              )}
            </TouchableOpacity>
          </Animated.View>
          <TouchableOpacity style={s.iconBtn} onPress={() => navigation.navigate("Profile")}>
            <Text style={s.iconBtnText}>👤</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>

      {/* SEARCH */}
      <View style={s.searchWrap}>
        <View style={s.searchBox}>
          <Text style={s.searchIcon}>🔍</Text>
          <TextInput
            style={s.searchInput}
            placeholder="Search crops, fruits, grains..."
            placeholderTextColor="#9ABAA5"
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Text style={s.clearBtn}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity style={s.filterBtn} onPress={() => navigation.navigate("Search")}>
          <Text style={s.filterIcon}>⚡</Text>
        </TouchableOpacity>
      </View>

      {/* FARMER ACTIONS */}
      {isFarmer && (
        <View style={s.farmerStrip}>
          <TouchableOpacity style={s.farmerBtn} onPress={() => navigation.navigate("AddProduct")}>
            <LinearGradient colors={["#F5C542", "#D4A017"]} style={s.farmerBtnGrad}>
              <Text style={s.farmerBtnText}>➕ List Product</Text>
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity style={s.farmerBtn2} onPress={() => navigation.navigate("FarmerDashboard")}>
            <Text style={s.farmerBtn2Text}>📊 Dashboard</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* BUYER QUICK ACTIONS */}
      {!isFarmer && (
        <View style={s.qaRow}>
          {[
            { icon: "📦", label: "Orders",  screen: "OrderHistory" },
            { icon: "🛒", label: "Cart",    screen: "Cart"         },
            { icon: "👤", label: "Profile", screen: "Profile"      },
            { icon: "🚪", label: "Logout",  action: signOut        },
          ].map((qa, i) => (
            <TouchableOpacity
              key={i} style={s.qaBtn}
              onPress={qa.action || (() => navigation.navigate(qa.screen))}
            >
              <Text style={s.qaIcon}>{qa.icon}</Text>
              <Text style={s.qaLabel}>{qa.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* CATEGORY PILLS */}
      <View style={s.catScroll}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.catContent}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[s.catPill, selectedCat === cat.id && s.catPillActive]}
              onPress={() => setSelectedCat(cat.id)}
            >
              <Text style={s.catIcon}>{cat.icon}</Text>
              <Text style={[s.catLabel, selectedCat === cat.id && s.catLabelActive]}>{cat.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* PRODUCTS — grouped by category when showing All */}
      {groups ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.gold} />}
          contentContainerStyle={{ paddingBottom: 30 }}
        >
          {groups.map((group) => (
            <View key={group.category}>
              <SectionHeader category={group.category} />
              <FlatList
                data={group.items}
                renderItem={renderProduct}
                keyExtractor={(item) => item.id?.toString()}
                numColumns={2}
                columnWrapperStyle={s.row}
                contentContainerStyle={{ paddingHorizontal: 20 }}
                scrollEnabled={false}
              />
            </View>
          ))}
        </ScrollView>
      ) : (
        <>
          <View style={s.sectionRow}>
            <Text style={s.sectionTitle}>{selectedCat === "All" ? "All Products" : selectedCat}</Text>
            <Text style={s.sectionCount}>{filtered.length} items</Text>
          </View>
          <FlatList
            data={filtered}
            renderItem={renderProduct}
            keyExtractor={(item) => item.id?.toString()}
            numColumns={2}
            columnWrapperStyle={s.row}
            contentContainerStyle={s.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.gold} />}
            ListEmptyComponent={
              <View style={s.empty}>
                <Text style={s.emptyIcon}>🌾</Text>
                <Text style={s.emptyText}>No products found</Text>
              </View>
            }
          />
        </>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.offWhite },
  topBg: { position: "absolute", top: 0, left: 0, right: 0, height: 260 },

  header: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingTop: 56, paddingHorizontal: 20, paddingBottom: 14,
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatarCircle: {
    width: 46, height: 46, borderRadius: 23, backgroundColor: COLORS.gold,
    justifyContent: "center", alignItems: "center",
    borderWidth: 2, borderColor: "rgba(255,255,255,0.3)",
  },
  avatarText: { color: COLORS.textPrimary, fontWeight: "900", fontSize: 18 },
  greetLabel: { color: COLORS.textLight, fontSize: 12 },
  greetName:  { color: COLORS.gold, fontWeight: "800", fontSize: 17, maxWidth: 160 },
  headerRight: { flexDirection: "row", gap: 8 },
  iconBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.12)",
    justifyContent: "center", alignItems: "center", position: "relative",
  },
  iconBtnText: { fontSize: 18 },
  cartBadge: {
    position: "absolute", top: -3, right: -3, backgroundColor: COLORS.gold,
    width: 18, height: 18, borderRadius: 9,
    justifyContent: "center", alignItems: "center",
    borderWidth: 2, borderColor: COLORS.forestMid,
  },
  cartBadgeText: { color: COLORS.textPrimary, fontSize: 9, fontWeight: "900" },

  searchWrap: { flexDirection: "row", paddingHorizontal: 20, gap: 10, marginBottom: 12 },
  searchBox: {
    flex: 1, flexDirection: "row", alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 16, paddingHorizontal: 14, height: 48, ...SHADOW.sm,
  },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.textPrimary, height: 48 },
  clearBtn: { color: "#888", fontSize: 16, padding: 4 },
  filterBtn: { width: 48, height: 48, borderRadius: 16, backgroundColor: COLORS.gold, justifyContent: "center", alignItems: "center", ...SHADOW.gold },
  filterIcon: { fontSize: 20 },

  farmerStrip: { flexDirection: "row", paddingHorizontal: 20, gap: 10, marginBottom: 12 },
  farmerBtn: { flex: 1, borderRadius: 16, overflow: "hidden", ...SHADOW.gold },
  farmerBtnGrad: { padding: 12, alignItems: "center" },
  farmerBtnText: { color: COLORS.textPrimary, fontWeight: "800", fontSize: 13 },
  farmerBtn2: {
    flex: 1, backgroundColor: "rgba(255,255,255,0.13)",
    borderRadius: 16, padding: 12, alignItems: "center",
    borderWidth: 1, borderColor: "rgba(255,255,255,0.2)",
  },
  farmerBtn2Text: { color: COLORS.gold, fontWeight: "700", fontSize: 13 },

  qaRow: { flexDirection: "row", paddingHorizontal: 20, gap: 10, marginBottom: 16 },
  qaBtn: {
    flex: 1, backgroundColor: "rgba(255,255,255,0.13)",
    borderRadius: 16, paddingVertical: 12, alignItems: "center",
    borderWidth: 1, borderColor: "rgba(255,255,255,0.18)",
  },
  qaIcon: { fontSize: 20, lineHeight: 24 },
  qaLabel: { color: COLORS.textLight, fontSize: 11, marginTop: 4, fontWeight: "600" },

  catScroll: { height: 52, marginBottom: 8 },
  catContent: { paddingHorizontal: 20, gap: 8, alignItems: "center" },
  catPill: {
    flexDirection: "row", alignItems: "center", gap: 6,
    paddingHorizontal: 16, paddingVertical: 10,
    borderRadius: 20, borderWidth: 1.5, borderColor: "rgba(255,255,255,0.2)",
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  catPillActive: { backgroundColor: COLORS.gold, borderColor: COLORS.gold },
  catIcon: { fontSize: 14, lineHeight: 18 },
  catLabel: { color: COLORS.textLight, fontSize: 13, fontWeight: "600" },
  catLabelActive: { color: COLORS.textPrimary, fontWeight: "800" },

  // Section header for grouped view
  sectionHeaderRow: {
    flexDirection: "row", alignItems: "center", gap: 10,
    paddingHorizontal: 20, paddingVertical: 14, paddingTop: 20,
    backgroundColor: COLORS.offWhite,
  },
  sectionHeaderIcon: { fontSize: 22 },
  sectionHeaderTitle: { fontWeight: "900", fontSize: 18, color: COLORS.textPrimary },

  sectionRow: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingHorizontal: 20, marginBottom: 12, marginTop: 8,
  },
  sectionTitle: { color: COLORS.textPrimary, fontWeight: "800", fontSize: 17 },
  sectionCount: { color: COLORS.textSecondary, fontSize: 13 },

  listContent: { paddingHorizontal: 20, paddingBottom: 30 },
  row: { justifyContent: "space-between", marginBottom: 0 },

  card: {
    width: CARD_W, backgroundColor: COLORS.white,
    borderRadius: 20, marginBottom: 16, ...SHADOW.md, overflow: "hidden",
  },
  cardImgWrap: { position: "relative", height: 148 },
  cardImg: { width: "100%", height: "100%" },
  cardImgOverlay: { position: "absolute", bottom: 0, left: 0, right: 0, height: 60 },
  categoryTag: {
    position: "absolute", top: 8, left: 8,
    backgroundColor: COLORS.forestMid,
    paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8,
  },
  categoryTagText: { color: COLORS.gold, fontSize: 8, fontWeight: "800" },
  lowStockTag: {
    position: "absolute", top: 8, right: 8, backgroundColor: "#E74C3C",
    paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8,
  },
  lowStockText: { color: "#fff", fontSize: 8, fontWeight: "700" },
  locationBadge: {
    position: "absolute", bottom: 8, left: 8,
    backgroundColor: "rgba(0,0,0,0.45)",
    paddingHorizontal: 7, paddingVertical: 2, borderRadius: 8,
  },
  locationText: { color: "#fff", fontSize: 9, fontWeight: "600" },
  cardBody: { padding: 12 },
  cardName: { fontWeight: "800", color: COLORS.textPrimary, fontSize: 13, marginBottom: 3, lineHeight: 18 },
  cardFarmer: { color: COLORS.textMuted, fontSize: 11, marginBottom: 10 },
  cardFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  cardPrice: { color: COLORS.forestLight, fontWeight: "900", fontSize: 12 },
  addToCartBtn: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: COLORS.forestMid,
    justifyContent: "center", alignItems: "center",
  },
  addToCartIcon: { color: COLORS.gold, fontSize: 22, lineHeight: 24, fontWeight: "900" },

  empty: { alignItems: "center", marginTop: 60 },
  emptyIcon: { fontSize: 60 },
  emptyText: { color: COLORS.textSecondary, marginTop: 12, fontSize: 16 },
});

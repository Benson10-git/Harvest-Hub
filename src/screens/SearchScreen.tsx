import React, { useState, useRef } from "react";
import {
  View, Text, StyleSheet, TextInput, FlatList,
  TouchableOpacity, Image, ActivityIndicator, StatusBar,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { supabase } from "../lib/supabase";
import { useNavigation } from "@react-navigation/native";
import { useCart } from "../context/CartContext";
import { COLORS, SHADOW, formatPrice } from "../theme";

const TRENDING = ["Tomatoes","Rice","Mangoes","Cassava","Ginger","Onions","Plantain"];

export default function SearchScreen() {
  const navigation = useNavigation<any>();
  const { addToCart } = useCart();
  const [query,    setQuery]    = useState("");
  const [results,  setResults]  = useState<any[]>([]);
  const [loading,  setLoading]  = useState(false);
  const [searched, setSearched] = useState(false);
  const inputRef = useRef<TextInput>(null);

  const handleSearch = async (q?: string) => {
    const searchTerm = q || query;
    if (!searchTerm.trim()) return;
    setQuery(searchTerm);
    setLoading(true);
    setSearched(true);
    const { data } = await supabase.from("products").select("*").ilike("name", `%${searchTerm}%`);
    setResults(data || []);
    setLoading(false);
  };

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <LinearGradient colors={["#040E08","#071C0F","#0A2E1A"]} style={s.topBg} />

      <View style={s.header}>
        <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
          <Text style={s.backText}>‹</Text>
        </TouchableOpacity>
        <Text style={s.headerTitle}>Search</Text>
        <View style={{ width:44 }} />
      </View>

      {/* SEARCH BAR */}
      <View style={s.searchRow}>
        <View style={s.searchBox}>
          <Text style={s.searchIcon}>🔍</Text>
          <TextInput
            ref={inputRef}
            style={s.searchInput}
            placeholder="Search crops, farmers, categories…"
            placeholderTextColor="#A8C0B0"
            value={query} onChangeText={setQuery}
            onSubmitEditing={() => handleSearch()}
            returnKeyType="search"
            autoFocus
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => { setQuery(""); setResults([]); setSearched(false); }}>
              <Text style={s.clearText}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity style={s.searchBtn} onPress={() => handleSearch()}>
          <Text style={s.searchBtnText}>Go</Text>
        </TouchableOpacity>
      </View>

      <View style={s.body}>
        {/* TRENDING */}
        {!searched && (
          <View>
            <Text style={s.trendTitle}>🔥 Trending Searches</Text>
            <View style={s.trendRow}>
              {TRENDING.map((t) => (
                <TouchableOpacity key={t} style={s.trendChip} onPress={() => handleSearch(t)}>
                  <Text style={s.trendChipText}>{t}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {loading && <ActivityIndicator color={COLORS.forestMid} size="large" style={{ marginTop:40 }} />}

        {searched && !loading && results.length === 0 && (
          <View style={s.empty}>
            <Text style={s.emptyIcon}>🔍</Text>
            <Text style={s.emptyTitle}>No results for "{query}"</Text>
            <Text style={s.emptySub}>Try a different keyword or browse by category</Text>
          </View>
        )}

        <FlatList
          data={results}
          keyExtractor={(item) => item.id?.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom:30 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={s.card}
              onPress={() => navigation.navigate("ProductDetails", { product: item })}
              activeOpacity={0.85}
            >
              <Image source={{ uri: item.image }} style={s.cardImg} />
              <View style={s.cardInfo}>
                <Text style={s.cardName} numberOfLines={1}>{item.name}</Text>
                <Text style={s.cardCat}>{item.category}</Text>
                <Text style={s.cardFarmer} numberOfLines={1}>🌾 {item.farmer_name || "Local Farmer"}</Text>
                <Text style={s.cardPrice}>{formatPrice(item.price)}</Text>
              </View>
              <TouchableOpacity
                style={s.addBtn}
                onPress={() => { addToCart({ id:item.id, name:item.name, price:item.price, image:item.image }); Alert.alert("Added ✓"); }}
              >
                <Text style={s.addBtnText}>+</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          )}
        />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex:1, backgroundColor:COLORS.offWhite },
  topBg: { position:"absolute", top:0, left:0, right:0, height:180 },
  header: { flexDirection:"row", justifyContent:"space-between", alignItems:"center", paddingTop:56, paddingHorizontal:20, paddingBottom:14 },
  backBtn: { width:44, height:44, borderRadius:22, backgroundColor:"rgba(255,255,255,0.1)", justifyContent:"center", alignItems:"center" },
  backText: { color:COLORS.gold, fontSize:30, marginTop:-3 },
  headerTitle: { color:COLORS.gold, fontWeight:"900", fontSize:18 },
  searchRow: { flexDirection:"row", paddingHorizontal:20, gap:10, marginBottom:0 },
  searchBox: { flex:1, flexDirection:"row", alignItems:"center", backgroundColor:"rgba(255,255,255,0.95)", borderRadius:16, paddingHorizontal:14, height:50, ...SHADOW.sm },
  searchIcon: { fontSize:16, marginRight:8 },
  searchInput: { flex:1, fontSize:15, color:COLORS.textPrimary, height:50 },
  clearText: { color:"#AAA", fontSize:16, padding:4 },
  searchBtn: { backgroundColor:COLORS.gold, paddingHorizontal:18, borderRadius:16, justifyContent:"center", ...SHADOW.gold },
  searchBtnText: { color:COLORS.textPrimary, fontWeight:"900", fontSize:15 },
  body: { flex:1, backgroundColor:COLORS.white, borderTopLeftRadius:28, borderTopRightRadius:28, padding:20, marginTop:14 },
  trendTitle: { fontWeight:"900", color:COLORS.textPrimary, fontSize:15, marginBottom:12 },
  trendRow: { flexDirection:"row", flexWrap:"wrap", gap:10 },
  trendChip: { backgroundColor:COLORS.mist, borderRadius:20, paddingHorizontal:16, paddingVertical:9, borderWidth:1, borderColor:"#D5EDDE" },
  trendChipText: { color:COLORS.textSecondary, fontWeight:"700", fontSize:13 },
  empty: { alignItems:"center", marginTop:50 },
  emptyIcon: { fontSize:60 },
  emptyTitle: { color:COLORS.textPrimary, fontWeight:"900", fontSize:18, marginTop:14 },
  emptySub: { color:COLORS.textMuted, fontSize:13, textAlign:"center", marginTop:8 },
  card: { flexDirection:"row", backgroundColor:COLORS.white, borderRadius:18, marginBottom:12, overflow:"hidden", ...SHADOW.sm, borderWidth:1, borderColor:"#F0F5F2" },
  cardImg: { width:90, height:90 },
  cardInfo: { flex:1, padding:12 },
  cardName: { fontWeight:"800", color:COLORS.textPrimary, fontSize:14, marginBottom:2 },
  cardCat: { color:COLORS.textMuted, fontSize:11, marginBottom:3 },
  cardFarmer: { color:COLORS.textSecondary, fontSize:11, marginBottom:4 },
  cardPrice: { color:COLORS.forestMid, fontWeight:"800", fontSize:14 },
  addBtn: { width:44, justifyContent:"center", alignItems:"center", backgroundColor:COLORS.forestMid },
  addBtnText: { color:COLORS.gold, fontSize:26, fontWeight:"900" },
});

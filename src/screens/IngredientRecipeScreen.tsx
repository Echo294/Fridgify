import { useRoute } from "@react-navigation/native";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import FadeIn from "../components/FadeIn";
import RecipeCard from "../components/RecipeCard";
import { getRecipesByIngredients } from "../lib/recipes";

export default function IngredientRecipeScreen() {
  const route = useRoute();
  const { userIngredients } = route.params as { userIngredients: string[] };

  const [recipes, setRecipes] = useState<any[]>([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    loadInitialRecipes();
  }, []);

  const loadInitialRecipes = async () => {
    try {
      if (!userIngredients || userIngredients.length === 0) {
        console.log("❌ No ingredients passed to IngredientRecipeScreen");
        setRecipes([]);
        setLoading(false);
        return;
      }

      const firstPage = await getRecipesByIngredients(userIngredients, 0, 20);
      setRecipes(firstPage);
      setPage(1);
    } catch (err) {
      console.log("Error loading recipes:", err);
      setError("Could not load recipes. Please try again.");
    }
    setLoading(false);
  };

  const refreshRecipes = async () => {
    setRefreshing(true);

    try {
      // Reduced range (0–2) so offset stays within 0–40, less likely to
      // overshoot the pool of matching recipes Spoonacular has available.
      const randomPage = Math.floor(Math.random() * 3);
      console.log("REFRESH: requesting page", randomPage);

      let newPage = await getRecipesByIngredients(
        userIngredients,
        randomPage,
        20,
      );

      // If this page came back empty, we've run past the available
      // results — fall back to page 0 rather than showing a blank list.
      if (newPage.length === 0) {
        console.log("Empty page, falling back to page 0");
        newPage = await getRecipesByIngredients(userIngredients, 0, 20);
      }

      setRecipes(newPage);
      setPage(randomPage + 1);
      setRefreshKey((k) => k + 1);

      listRef.current?.scrollToOffset({ offset: 0, animated: true });
    } catch (err) {
      console.log("Error refreshing recipes:", err);
    }

    setRefreshing(false);
  };

  console.log(
    "RENDERING recipes, count:",
    recipes.length,
    "first id:",
    recipes[0]?.id,
  );

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          padding: 20,
        }}
      >
        <Text style={{ color: "red" }}>{error}</Text>
      </View>
    );
  }

  if (recipes.length === 0) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          padding: 20,
        }}
      >
        <Text>No recipes found for your current items.</Text>
      </View>
    );
  }

  return (
    <FlatList
      ref={listRef}
      data={recipes}
      keyExtractor={(item) => `${refreshKey}-${item.id}`}
      renderItem={({ item }) => (
        <FadeIn>
          <RecipeCard recipe={item} />
        </FadeIn>
      )}
      ListFooterComponent={
        <View style={{ padding: 20 }}>
          {refreshing ? (
            <ActivityIndicator size="large" />
          ) : (
            <TouchableOpacity
              onPress={refreshRecipes}
              style={{
                backgroundColor: "#4CAF50",
                padding: 15,
                borderRadius: 10,
                alignItems: "center",
              }}
            >
              <Text style={{ color: "white", fontSize: 16, fontWeight: "600" }}>
                Refresh Recipes
              </Text>
            </TouchableOpacity>
          )}
        </View>
      }
    />
  );
}

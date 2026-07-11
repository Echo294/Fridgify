import { useNavigation } from "@react-navigation/native";
import { useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import RecipeCard from "../components/RecipeCard";
import { buildQuizSearch, QUIZ_QUESTIONS } from "../lib/FoodQuizLogic";
import { getRecipesForQuiz } from "../lib/recipes";

export default function FoodQuizScreen() {
  const navigation = useNavigation<any>();

  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [selectedLabels, setSelectedLabels] = useState<Record<string, string>>(
    {},
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState<any[] | null>(null);

  const selectOption = (questionId: string, label: string, tags: string[]) => {
    setAnswers((prev) => ({ ...prev, [questionId]: tags }));
    setSelectedLabels((prev) => ({ ...prev, [questionId]: label }));
  };

  const allAnswered = QUIZ_QUESTIONS.every((q) => answers[q.id]);

  const handleSubmit = async () => {
    setLoading(true);
    setError("");

    try {
      const { query, type } = buildQuizSearch(answers);
      const recipes = await getRecipesForQuiz(query, type);

      if (recipes.length === 0) {
        setError(
          "Couldn't find a match for that combo — try different answers.",
        );
      } else {
        setResults(recipes);
      }
    } catch (err) {
      console.log("Quiz search error:", err);
      setError("Something went wrong finding recipes. Please try again.");
    }

    setLoading(false);
  };

  const handleRetake = () => {
    setAnswers({});
    setSelectedLabels({});
    setResults(null);
    setError("");
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={styles.loadingText}>Finding recipes for you...</Text>
      </View>
    );
  }

  if (results) {
    return (
      <View style={{ flex: 1 }}>
        <FlatList
          data={results}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => <RecipeCard recipe={item} />}
          contentContainerStyle={{ paddingBottom: 20 }}
          ListHeaderComponent={
            <Text style={styles.resultsTitle}>Here's what you should eat</Text>
          }
        />
        <TouchableOpacity
          style={styles.retakeButtonFixed}
          onPress={handleRetake}
        >
          <Text style={styles.retakeButtonText}>Take Quiz Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      <Text style={styles.title}>What should I eat?</Text>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      {QUIZ_QUESTIONS.map((q) => (
        <View key={q.id} style={styles.questionBlock}>
          <Text style={styles.questionText}>{q.question}</Text>

          <View style={styles.optionsRow}>
            {q.options.map((option) => {
              const isSelected = selectedLabels[q.id] === option.label;
              return (
                <TouchableOpacity
                  key={option.label}
                  style={[
                    styles.optionButton,
                    isSelected && styles.optionButtonSelected,
                  ]}
                  onPress={() => selectOption(q.id, option.label, option.tags)}
                >
                  <Text
                    style={[
                      styles.optionText,
                      isSelected && styles.optionTextSelected,
                    ]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      ))}

      <TouchableOpacity
        style={[
          styles.submitButton,
          !allAnswered && styles.submitButtonDisabled,
        ]}
        onPress={handleSubmit}
        disabled={!allAnswered}
      >
        <Text style={styles.submitButtonText}>
          {allAnswered ? "Get My Answer" : "Answer all questions"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  loadingText: { marginTop: 10, color: "black" },
  errorText: { color: "red", marginBottom: 16, textAlign: "center" },
  title: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 20,
    color: "black",
  },
  questionBlock: { marginBottom: 20 },
  questionText: {
    fontSize: 18,
    marginBottom: 10,
    color: "black",
  },
  optionsRow: {
    flexDirection: "row",
    gap: 12,
  },
  optionButton: {
    flex: 1,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    alignItems: "center",
  },
  optionButtonSelected: {
    backgroundColor: "#4CAF50",
    borderColor: "#4CAF50",
  },
  optionText: {
    fontSize: 16,
    color: "black",
  },
  optionTextSelected: {
    color: "white",
    fontWeight: "600",
  },
  submitButton: {
    marginTop: 10,
    backgroundColor: "#4CAF50",
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: "center",
  },
  submitButtonDisabled: {
    backgroundColor: "#ccc",
  },
  submitButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  resultsTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "black",
    padding: 20,
    paddingBottom: 10,
  },
  retakeButtonFixed: {
    backgroundColor: "#4CAF50",
    paddingVertical: 14,
    margin: 16,
    borderRadius: 10,
    alignItems: "center",
  },
  retakeButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
});

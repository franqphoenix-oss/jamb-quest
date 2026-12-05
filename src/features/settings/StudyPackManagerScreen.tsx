import { useCallback, useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { File } from "expo-file-system";

import {
  activatePackVersion,
  getInstalledPacks,
  removeImportedPack,
  type PackRecord,
} from "@/database/repositories/packRepository";
import { importStudyPack } from "@/content/services/studyPackImporter";
import { useProgress } from "@/hooks/useProgress";
import { useTheme } from "@/hooks/useTheme";

export default function StudyPackManagerScreen() {
  const { theme } = useTheme();
  const { refresh, initializationError } = useProgress();
  const [packs, setPacks] = useState<PackRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadPacks = useCallback(async () => {
    setLoadError(null);
    try {
      setPacks(await getInstalledPacks());
    } catch (error) {
      console.error("Unable to load installed study packs:", error);
      setLoadError(
        error instanceof Error ? error.message : "Unable to load study packs.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPacks();
  }, [loadPacks]);

  const handleImport = async () => {
    setBusyAction("import");
    try {
      const result = await importStudyPack();
      if (result.status === "cancelled") {
        return;
      }
      await refresh();
      await loadPacks();
      if (result.status === "duplicate") {
        Alert.alert(
          "Already installed",
          `${result.pack.title} version ${result.pack.version} is already installed.`,
        );
      } else if (result.status === "installed") {
        Alert.alert(
          "Pack imported",
          `${result.packId} version ${result.version} is now installed.`,
        );
      } else {
        Alert.alert(
          "Study packs processed",
          `${result.installedCount} pack(s) installed.\n${result.duplicateCount} already installed.`,
        );
      }
    } catch (error) {
      console.error("Unable to import study pack:", error);
      Alert.alert(
        "Study pack import failed",
        error instanceof Error
          ? error.message
          : "The file could not be imported.",
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleActivate = async (pack: PackRecord) => {
    const key = `${pack.packId}@${pack.version}`;
    setBusyAction(key);
    try {
      await activatePackVersion(pack.packId, pack.version);
      await refresh();
      await loadPacks();
    } catch (error) {
      console.error("Unable to activate study pack:", error);
      Alert.alert(
        "Unable to activate pack",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleRemove = async (pack: PackRecord) => {
    const key = `${pack.packId}@${pack.version}`;
    setBusyAction(key);
    try {
      const removed = await removeImportedPack(pack.packId, pack.version);
      const file = new File(removed.storagePath);
      if (file.exists) {
        file.delete();
      }
      await refresh();
      await loadPacks();
    } catch (error) {
      console.error("Unable to remove study pack:", error);
      Alert.alert(
        "Unable to remove pack",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <SafeAreaView
      edges={["top"]}
      style={{ flex: 1, backgroundColor: theme.colors.background }}
    >
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 36 }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Pressable accessibilityRole="button" onPress={() => router.back()}>
            <Text style={{ color: theme.colors.primary, fontWeight: "700" }}>
              ‹ Back
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/quiz-history")}
          >
            <Text style={{ color: theme.colors.primary, fontWeight: "700" }}>
              Quiz history
            </Text>
          </Pressable>
        </View>

        <Text
          style={{
            color: theme.colors.text,
            fontSize: 25,
            fontWeight: "800",
            marginTop: 22,
          }}
        >
          Study Packs
        </Text>
        <Text
          style={{
            color: theme.colors.textSecondary,
            fontSize: 13,
            lineHeight: 20,
            marginTop: 5,
          }}
        >
          Import verified JSON study packs and choose the active version for
          each subject and week.
        </Text>

        {initializationError && (
          <Text
            style={{
              color: theme.colors.danger,
              fontSize: 12,
              marginTop: 12,
            }}
          >
            Progress storage needs attention: {initializationError.message}
          </Text>
        )}

        <Pressable
          accessibilityRole="button"
          disabled={busyAction !== null}
          onPress={() => void handleImport()}
          style={{
            minHeight: 50,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: theme.colors.primary,
            borderRadius: 13,
            marginTop: 20,
            opacity: busyAction === null ? 1 : 0.6,
          }}
        >
          <Text style={{ color: "#FFFFFF", fontWeight: "800" }}>
            {busyAction === "import" ? "Importing..." : "Import Study Pack"}
          </Text>
        </Pressable>

        <Text
          style={{
            color: theme.colors.text,
            fontSize: 17,
            fontWeight: "800",
            marginTop: 28,
            marginBottom: 12,
          }}
        >
          Installed Packs
        </Text>

        {isLoading ? (
          <Text style={{ color: theme.colors.textSecondary }}>
            Loading installed packs...
          </Text>
        ) : loadError ? (
          <Text style={{ color: theme.colors.danger }}>{loadError}</Text>
        ) : packs.length === 0 ? (
          <Text style={{ color: theme.colors.textSecondary }}>
            No study packs are installed yet.
          </Text>
        ) : (
          packs.map((pack) => {
            const key = `${pack.packId}@${pack.version}`;
            const isBusy = busyAction === key;
            return (
              <View
                key={key}
                style={{
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  borderWidth: 1,
                  borderRadius: 15,
                  padding: 15,
                  marginBottom: 11,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <Text
                    style={{
                      color: theme.colors.text,
                      fontSize: 14,
                      fontWeight: "800",
                      flex: 1,
                    }}
                  >
                    {pack.title}
                  </Text>
                  <Text
                    style={{
                      color: pack.isActive
                        ? theme.colors.success
                        : theme.colors.textSecondary,
                      fontSize: 11,
                      fontWeight: "800",
                    }}
                  >
                    {pack.isActive ? "ACTIVE" : `v${pack.version}`}
                  </Text>
                </View>
                <Text
                  style={{
                    color: theme.colors.textSecondary,
                    fontSize: 12,
                    marginTop: 5,
                  }}
                >
                  {pack.subjectId} · Week {pack.weekNumber} · {pack.lessonCount}{" "}
                  lessons · {pack.questionCount} questions
                </Text>
                <Text
                  style={{
                    color: theme.colors.textSecondary,
                    fontSize: 11,
                    marginTop: 4,
                  }}
                >
                  {pack.source === "bundled"
                    ? "Included pack"
                    : "Imported pack"}
                  {pack.isActive ? ` · Version ${pack.version}` : ""}
                </Text>

                <View
                  style={{
                    flexDirection: "row",
                    gap: 10,
                    marginTop: 12,
                  }}
                >
                  {!pack.isActive && (
                    <Pressable
                      accessibilityRole="button"
                      disabled={isBusy}
                      onPress={() => void handleActivate(pack)}
                      style={{
                        borderRadius: 10,
                        backgroundColor: theme.colors.primarySoft,
                        paddingVertical: 9,
                        paddingHorizontal: 12,
                        opacity: isBusy ? 0.5 : 1,
                      }}
                    >
                      <Text
                        style={{
                          color: theme.colors.primaryStrong,
                          fontSize: 12,
                          fontWeight: "700",
                        }}
                      >
                        Activate
                      </Text>
                    </Pressable>
                  )}
                  {pack.source === "imported" && !pack.isActive && (
                    <Pressable
                      accessibilityRole="button"
                      disabled={isBusy}
                      onPress={() => void handleRemove(pack)}
                      style={{
                        borderRadius: 10,
                        backgroundColor: theme.colors.surfaceSubtle,
                        paddingVertical: 9,
                        paddingHorizontal: 12,
                        opacity: isBusy ? 0.5 : 1,
                      }}
                    >
                      <Text
                        style={{
                          color: theme.colors.danger,
                          fontSize: 12,
                          fontWeight: "700",
                        }}
                      >
                        Remove
                      </Text>
                    </Pressable>
                  )}
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

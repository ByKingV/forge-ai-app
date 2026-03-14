/**
 * Forge AI - Android Native App
 * React Native + Expo
 * Design: Industrial Dark — #050505 bg, #ea580c primary, white text
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Modal,
  ActivityIndicator,
  Image,
  SafeAreaView,
  StatusBar,
  Animated,
  Easing,
  Platform,
  Share,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Zap, Settings, History, Copy, Check, Sparkles, ChevronRight, Mic2, Database, Download, Info, RefreshCw, X } from 'lucide-react-native';

const COLORS = {
  bg: '#050505',
  surface: '#0a0a0a',
  border: 'rgba(255,255,255,0.05)',
  text: '#ffffff',
  textSecondary: '#a0a0a0',
  textTertiary: '#666666',
  primary: '#ea580c',
  primaryLight: '#ff6b1a',
};

export default function App() {
  const [isAppLoading, setIsAppLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'studio' | 'history'>('studio');
  const [userQuery, setUserQuery] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [masterPrompt, setMasterPrompt] = useState(`Sen evrensel bir içerik mimarısın. 
Kullanıcının girişini analiz et.

KOMUT KURALLARI:
1. Eğer giriş "İdea:" ile başlıyorsa: SADECE verilen konuya uygun 10 tane viral video başlığı üret.
2. Eğer normal metin girilmişse: Senaryo, TTS talimatı ve Görsel Promptlar üret.

ÇIKTI FORMATI (JSON):
{
  "isIdeaRequest": boolean,
  "ideas": ["..."],
  "ttsPrompt": "...",
  "script": "...",
  "prompts": ["..."],
  "seo": { "title": "...", "description": "...", "tags": "..." }
}`);

  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isImageLoading, setIsImageLoading] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [tempApiKey, setTempApiKey] = useState('');
  const [tempPrompt, setTempPrompt] = useState('');

  const splashAnim = React.useRef(new Animated.Value(0)).current;

  // Splash Screen & Load History
  useEffect(() => {
    const loadData = async () => {
      try {
        const [savedApiKey, savedPrompt, savedHistory] = await Promise.all([
          AsyncStorage.getItem('forge_api_key'),
          AsyncStorage.getItem('forge_master_prompt'),
          AsyncStorage.getItem('forge_v6_history'),
        ]);
        if (savedApiKey) setApiKey(savedApiKey);
        if (savedPrompt) setMasterPrompt(savedPrompt);
        if (savedHistory) setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.warn('Failed to load data:', e);
      }

      // Splash animation
      Animated.sequence([
        Animated.timing(splashAnim, {
          toValue: 1,
          duration: 1200,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.delay(1300),
        Animated.timing(splashAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start(() => setIsAppLoading(false));
    };
    loadData();
  }, []);

  const saveToHistory = async (newItem: any) => {
    const updated = [newItem, ...history].slice(0, 50);
    setHistory(updated);
    try {
      await AsyncStorage.setItem('forge_v6_history', JSON.stringify(updated));
    } catch (e) {
      console.warn('Failed to save history:', e);
    }
  };

  const generateContent = async () => {
    if (!userQuery.trim()) return;
    if (!apiKey.trim()) {
      setShowSettings(true);
      return;
    }
    setIsGenerating(true);
    setResult(null);

    const callGemini = async (retries = 3): Promise<any> => {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: `Girdi: ${userQuery}\n\nKurallar:\n${masterPrompt}` }] }],
              generationConfig: { responseMimeType: 'application/json' },
            }),
          }
        );
        if (!response.ok) throw new Error('API Error');
        const data = await response.json();
        return JSON.parse(data.candidates[0].content.parts[0].text);
      } catch (e) {
        if (retries > 0) return callGemini(retries - 1);
        throw e;
      }
    };

    try {
      const parsed = await callGemini();
      setResult(parsed);
      saveToHistory({ id: Date.now(), query: userQuery, ...parsed });
    } catch (e) {
      alert('Bağlantı hatası. Lütfen API anahtarınızı ve internet bağlantınızı kontrol edin.');
    } finally {
      setIsGenerating(false);
    }
  };

  const copy = (text: string, id: string) => {
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const generateImage = async (p: string) => {
    if (!apiKey.trim()) {
      setShowSettings(true);
      return;
    }
    setIsImageLoading(true);
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/imagen-4.0-generate-001:predict?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            instances: [{ prompt: `9:16 vertical, high quality cinematic: ${p}` }],
            parameters: { sampleCount: 1 },
          }),
        }
      );
      const data = await res.json();
      if (data.predictions?.[0]?.bytesBase64Encoded) {
        setPreviewImage(`data:image/png;base64,${data.predictions[0].bytesBase64Encoded}`);
      } else {
        throw new Error('No image data');
      }
    } catch {
      try {
        const fallRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image-preview:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: `9:16 cinematic portrait: ${p}` }] }],
              generationConfig: { responseModalities: ['IMAGE'] },
            }),
          }
        );
        const fallData = await fallRes.json();
        const base64 = fallData.candidates?.[0]?.content?.parts?.find(
          (part: any) => part.inlineData
        )?.inlineData?.data;
        if (base64) {
          setPreviewImage(`data:image/png;base64,${base64}`);
        } else {
          alert('Görsel oluşturulamadı.');
        }
      } catch {
        alert('Görsel oluşturma hatası.');
      }
    } finally {
      setIsImageLoading(false);
    }
  };

  const openSettings = () => {
    setTempApiKey(apiKey);
    setTempPrompt(masterPrompt);
    setShowSettings(true);
  };

  const saveSettings = async () => {
    setApiKey(tempApiKey);
    setMasterPrompt(tempPrompt);
    try {
      await Promise.all([
        AsyncStorage.setItem('forge_api_key', tempApiKey),
        AsyncStorage.setItem('forge_master_prompt', tempPrompt),
      ]);
    } catch (e) {
      console.warn('Failed to save settings:', e);
    }
    setShowSettings(false);
  };

  const clearHistory = async () => {
    setHistory([]);
    try {
      await AsyncStorage.removeItem('forge_v6_history');
    } catch (e) {
      console.warn('Failed to clear history:', e);
    }
  };

  // ─── Splash Screen ───────────────────────────────────────────────────────────
  if (isAppLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.bg, justifyContent: 'center', alignItems: 'center' }}>
        <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
        <Animated.View
          style={{
            opacity: splashAnim,
            transform: [
              {
                scale: splashAnim.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: [0.8, 1.1, 1],
                }),
              },
            ],
          }}
        >
          <View
            style={{
              width: 100,
              height: 100,
              backgroundColor: COLORS.primary,
              borderRadius: 24,
              justifyContent: 'center',
              alignItems: 'center',
              marginBottom: 24,
              shadowColor: COLORS.primary,
              shadowOpacity: 0.4,
              shadowRadius: 20,
              elevation: 10,
            }}
          >
            <Zap size={48} color="white" strokeWidth={2.5} />
          </View>
          <Text style={{ fontSize: 24, fontWeight: '900', color: 'white', letterSpacing: 2, textAlign: 'center' }}>
            FORGE AI
          </Text>
          <Text style={{ fontSize: 10, fontWeight: '900', color: COLORS.primary, letterSpacing: 3, marginTop: 8, textAlign: 'center' }}>
            DÜNYAYI İNŞA ET
          </Text>
        </Animated.View>
      </View>
    );
  }

  // ─── Main App ────────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />

      {/* Header */}
      <View
        style={{
          backgroundColor: COLORS.bg,
          borderBottomWidth: 1,
          borderBottomColor: COLORS.border,
          paddingHorizontal: 16,
          paddingVertical: 12,
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View
            style={{
              width: 40,
              height: 40,
              backgroundColor: COLORS.primary,
              borderRadius: 8,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Zap size={20} color="white" strokeWidth={2.5} />
          </View>
          <Text style={{ fontSize: 16, fontWeight: '900', color: 'white', letterSpacing: 0.5 }}>
            FORGE <Text style={{ color: COLORS.primary }}>6.5</Text>
          </Text>
        </View>
        <TouchableOpacity
          onPress={openSettings}
          style={{
            padding: 12,
            backgroundColor: 'rgba(255,255,255,0.05)',
            borderRadius: 12,
          }}
        >
          <Settings size={22} color={COLORS.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView
        style={{ flex: 1, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'studio' ? (
          <View>
            {/* API Key Warning */}
            {!apiKey.trim() && (
              <TouchableOpacity
                onPress={openSettings}
                style={{
                  backgroundColor: 'rgba(234,88,12,0.1)',
                  borderWidth: 1,
                  borderColor: 'rgba(234,88,12,0.3)',
                  borderRadius: 20,
                  padding: 16,
                  marginBottom: 24,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <Info size={18} color={COLORS.primary} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 10, fontWeight: '900', color: COLORS.primary, letterSpacing: 1 }}>
                    API ANAHTARI GEREKLİ
                  </Text>
                  <Text style={{ fontSize: 9, color: COLORS.textTertiary, marginTop: 4 }}>
                    Ayarlar'a girerek Gemini API anahtarınızı ekleyin.
                  </Text>
                </View>
                <ChevronRight size={18} color={COLORS.primary} />
              </TouchableOpacity>
            )}

            {/* Input */}
            <View style={{ marginBottom: 16 }}>
              <View
                style={{
                  backgroundColor: COLORS.surface,
                  borderWidth: 1,
                  borderColor: COLORS.border,
                  borderRadius: 20,
                  padding: 16,
                }}
              >
                <TextInput
                  value={userQuery}
                  onChangeText={setUserQuery}
                  placeholder="Bir fikir girin veya 'İdea: ' yazarak başlayın..."
                  placeholderTextColor={COLORS.textTertiary}
                  multiline
                  numberOfLines={6}
                  style={{
                    color: 'white',
                    fontSize: 14,
                    fontWeight: '500',
                  }}
                />
              </View>
            </View>

            {/* Generate Button */}
            <TouchableOpacity
              onPress={generateContent}
              disabled={isGenerating || !userQuery.trim()}
              style={{
                backgroundColor: isGenerating || !userQuery.trim() ? 'rgba(234,88,12,0.4)' : COLORS.primary,
                paddingVertical: 20,
                borderRadius: 18,
                flexDirection: 'row',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 12,
                marginBottom: 24,
              }}
            >
              {isGenerating ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <>
                  <Sparkles size={16} color="white" />
                  <Text style={{ fontSize: 10, fontWeight: '900', color: 'white', letterSpacing: 2 }}>
                    ANALİZİ BAŞLAT
                  </Text>
                </>
              )}
            </TouchableOpacity>

            {/* Results */}
            {result && (
              <View>
                {result.isIdeaRequest || result.ideas?.length > 0 ? (
                  <View>
                    <Text style={{ fontSize: 10, fontWeight: '900', color: COLORS.textTertiary, letterSpacing: 1, marginBottom: 16, marginLeft: 16 }}>
                      VIDEO FİKİRLERİ
                    </Text>
                    {result.ideas?.map((idea: string, i: number) => (
                      <View
                        key={i}
                        style={{
                          backgroundColor: COLORS.surface,
                          borderWidth: 1,
                          borderColor: COLORS.border,
                          borderRadius: 18,
                          padding: 16,
                          marginBottom: 12,
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                        }}
                      >
                        <Text style={{ flex: 1, fontSize: 13, color: COLORS.textSecondary, lineHeight: 18 }}>
                          <Text style={{ color: COLORS.primary, fontWeight: '900' }}>#{i + 1} </Text>
                          {idea}
                        </Text>
                        <TouchableOpacity
                          onPress={() => copy(idea, `i-${i}`)}
                          style={{ marginLeft: 12 }}
                        >
                          {copiedId === `i-${i}` ? (
                            <Check size={18} color="#22c55e" />
                          ) : (
                            <Copy size={18} color={COLORS.textTertiary} />
                          )}
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                ) : (
                  <View>
                    {/* Script */}
                    {result.script && (
                      <View
                        style={{
                          backgroundColor: COLORS.surface,
                          borderWidth: 1,
                          borderColor: COLORS.border,
                          borderRadius: 24,
                          padding: 20,
                          marginBottom: 24,
                        }}
                      >
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                            <Mic2 size={14} color={COLORS.primary} />
                            <Text style={{ fontSize: 10, fontWeight: '900', color: COLORS.primary, letterSpacing: 1 }}>
                              SENARYO VERİSİ
                            </Text>
                          </View>
                          <TouchableOpacity onPress={() => copy(result.script, 'scr')}>
                            {copiedId === 'scr' ? (
                              <Check size={18} color="#22c55e" />
                            ) : (
                              <Copy size={18} color={COLORS.textTertiary} />
                            )}
                          </TouchableOpacity>
                        </View>
                        <Text style={{ fontSize: 13, color: COLORS.textSecondary, lineHeight: 18, fontStyle: 'italic' }}>
                          "{result.script}"
                        </Text>
                      </View>
                    )}

                    {/* Visual Prompts */}
                    {result.prompts?.length > 0 && (
                      <View style={{ marginBottom: 24 }}>
                        <Text style={{ fontSize: 10, fontWeight: '900', color: COLORS.textTertiary, letterSpacing: 1, marginBottom: 12, marginLeft: 16 }}>
                          GÖRSEL SAHNELER
                        </Text>
                        {result.prompts.map((p: string, i: number) => (
                          <View
                            key={i}
                            style={{
                              backgroundColor: COLORS.surface,
                              borderWidth: 1,
                              borderColor: COLORS.border,
                              borderRadius: 16,
                              padding: 16,
                              marginBottom: 12,
                              flexDirection: 'row',
                              alignItems: 'center',
                              gap: 12,
                            }}
                          >
                            <Text
                              style={{
                                flex: 1,
                                fontSize: 11,
                                color: COLORS.textTertiary,
                                fontFamily: 'monospace',
                                lineHeight: 16,
                              }}
                              numberOfLines={3}
                            >
                              {p}
                            </Text>
                            <View style={{ flexDirection: 'row', gap: 8 }}>
                              <TouchableOpacity
                                onPress={() => copy(p, `p-${i}`)}
                                style={{
                                  padding: 10,
                                  backgroundColor: 'rgba(255,255,255,0.05)',
                                  borderRadius: 12,
                                }}
                              >
                                {copiedId === `p-${i}` ? (
                                  <Check size={16} color="#22c55e" />
                                ) : (
                                  <Copy size={16} color={COLORS.textTertiary} />
                                )}
                              </TouchableOpacity>
                              <TouchableOpacity
                                onPress={() => generateImage(p)}
                                style={{
                                  padding: 10,
                                  backgroundColor: 'rgba(234,88,12,0.1)',
                                  borderRadius: 12,
                                }}
                              >
                                <Sparkles size={16} color={COLORS.primary} />
                              </TouchableOpacity>
                            </View>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>
                )}
              </View>
            )}
          </View>
        ) : (
          /* History Tab */
          <View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, paddingHorizontal: 16 }}>
              <Text style={{ fontSize: 10, fontWeight: '900', color: COLORS.textTertiary, letterSpacing: 1 }}>
                SON İŞLEMLER
              </Text>
              <TouchableOpacity onPress={clearHistory}>
                <Text style={{ fontSize: 10, fontWeight: '900', color: '#7f1d1d' }}>
                  TEMİZLE
                </Text>
              </TouchableOpacity>
            </View>
            {history.length === 0 ? (
              <View style={{ paddingVertical: 60, justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ fontSize: 12, fontWeight: '900', color: COLORS.textTertiary }}>
                  GEÇMİŞ HENÜZ BOŞ
                </Text>
              </View>
            ) : (
              <FlatList
                data={history}
                keyExtractor={(item) => item.id.toString()}
                scrollEnabled={false}
                renderItem={({ item: h }) => (
                  <TouchableOpacity
                    onPress={() => {
                      setResult(h);
                      setActiveTab('studio');
                    }}
                    style={{
                      backgroundColor: COLORS.surface,
                      borderWidth: 1,
                      borderColor: COLORS.border,
                      borderRadius: 16,
                      padding: 16,
                      marginBottom: 12,
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
                      <View
                        style={{
                          width: 40,
                          height: 40,
                          backgroundColor: 'rgba(234,88,12,0.1)',
                          borderRadius: 8,
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}
                      >
                        <Database size={18} color={COLORS.primary} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 12, fontWeight: '900', color: COLORS.textSecondary }} numberOfLines={1}>
                          {h.query}
                        </Text>
                        <Text style={{ fontSize: 8, fontWeight: '900', color: COLORS.textTertiary, marginTop: 4 }}>
                          {new Date(h.id).toLocaleDateString('tr-TR')}
                        </Text>
                      </View>
                    </View>
                    <ChevronRight size={20} color={COLORS.textTertiary} />
                  </TouchableOpacity>
                )}
              />
            )}
          </View>
        )}
      </ScrollView>

      {/* Bottom Navigation */}
      <View
        style={{
          position: 'absolute',
          bottom: 24,
          left: 0,
          right: 0,
          alignItems: 'center',
        }}
      >
        <View
          style={{
            backgroundColor: 'rgba(255,255,255,0.05)',
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.1)',
            borderRadius: 20,
            padding: 8,
            flexDirection: 'row',
            gap: 8,
            width: 280,
          }}
        >
          <TouchableOpacity
            onPress={() => setActiveTab('studio')}
            style={{
              flex: 1,
              paddingVertical: 16,
              borderRadius: 15,
              backgroundColor: activeTab === 'studio' ? COLORS.primary : 'transparent',
              flexDirection: 'row',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Zap size={18} color={activeTab === 'studio' ? 'white' : COLORS.textTertiary} />
            <Text
              style={{
                fontSize: 10,
                fontWeight: '900',
                color: activeTab === 'studio' ? 'white' : COLORS.textTertiary,
                letterSpacing: 1,
              }}
            >
              STUDIO
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab('history')}
            style={{
              flex: 1,
              paddingVertical: 16,
              borderRadius: 15,
              backgroundColor: activeTab === 'history' ? COLORS.primary : 'transparent',
              flexDirection: 'row',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <History size={18} color={activeTab === 'history' ? 'white' : COLORS.textTertiary} />
            <Text
              style={{
                fontSize: 10,
                fontWeight: '900',
                color: activeTab === 'history' ? 'white' : COLORS.textTertiary,
                letterSpacing: 1,
              }}
            >
              GEÇMİŞ
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Image Preview Modal */}
      <Modal visible={!!previewImage} transparent animationType="fade">
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.95)', justifyContent: 'center', alignItems: 'center', padding: 16 }}>
          <View
            style={{
              width: '100%',
              maxWidth: 300,
              aspectRatio: 9 / 16,
              backgroundColor: 'black',
              borderRadius: 24,
              overflow: 'hidden',
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.1)',
            }}
          >
            {previewImage && <Image source={{ uri: previewImage }} style={{ width: '100%', height: '100%' }} />}

            <View
              style={{
                position: 'absolute',
                top: 16,
                left: 16,
                right: 16,
                flexDirection: 'row',
                justifyContent: 'space-between',
              }}
            >
              <TouchableOpacity
                onPress={() => setPreviewImage(null)}
                style={{
                  padding: 12,
                  backgroundColor: 'rgba(0,0,0,0.5)',
                  borderRadius: 24,
                }}
              >
                <X size={24} color="white" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  if (previewImage) {
                    Share.share({
                      url: previewImage,
                      title: 'Forge AI Görsel',
                    });
                  }
                }}
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                  backgroundColor: COLORS.primary,
                  borderRadius: 12,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <Download size={18} color="white" />
                <Text style={{ fontSize: 10, fontWeight: '900', color: 'white', letterSpacing: 1 }}>
                  KAYDET
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Image Loading Modal */}
      <Modal visible={isImageLoading} transparent>
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.9)',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <View style={{ alignItems: 'center', gap: 24 }}>
            <View style={{ position: 'relative', width: 60, height: 60 }}>
              <ActivityIndicator size={60} color={COLORS.primary} />
              <View
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  marginTop: -10,
                  marginLeft: -10,
                }}
              >
                <Sparkles size={20} color={COLORS.primary} />
              </View>
            </View>
            <Text style={{ fontSize: 10, fontWeight: '900', color: COLORS.primary, letterSpacing: 2 }}>
              GÖRSEL İNŞA EDİLİYOR
            </Text>
          </View>
        </View>
      </Modal>

      {/* Settings Modal */}
      <Modal visible={showSettings} transparent animationType="fade">
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.98)',
            justifyContent: 'flex-end',
          }}
        >
          <View
            style={{
              backgroundColor: COLORS.surface,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              borderWidth: 1,
              borderBottomWidth: 0,
              borderColor: COLORS.border,
              padding: 24,
              maxHeight: '90%',
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Settings size={14} color={COLORS.primary} />
                <Text style={{ fontSize: 12, fontWeight: '900', color: COLORS.primary, letterSpacing: 1 }}>
                  FORGE AYARLARI
                </Text>
              </View>
              <TouchableOpacity onPress={() => setShowSettings(false)}>
                <X size={24} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* API Key Input */}
              <View style={{ marginBottom: 24 }}>
                <Text style={{ fontSize: 10, fontWeight: '900', color: COLORS.textTertiary, letterSpacing: 1, marginBottom: 8 }}>
                  GEMINI API ANAHTARI
                </Text>
                <TextInput
                  value={tempApiKey}
                  onChangeText={setTempApiKey}
                  placeholder="AIza..."
                  placeholderTextColor={COLORS.textTertiary}
                  secureTextEntry
                  style={{
                    backgroundColor: 'black',
                    borderWidth: 1,
                    borderColor: COLORS.border,
                    borderRadius: 12,
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    color: 'white',
                    fontSize: 13,
                    fontFamily: 'monospace',
                  }}
                />
                <Text style={{ fontSize: 9, color: COLORS.textTertiary, marginTop: 8 }}>
                  Google AI Studio'dan ücretsiz alabilirsiniz: aistudio.google.com
                </Text>
              </View>

              {/* Master Prompt */}
              <View style={{ marginBottom: 24 }}>
                <Text style={{ fontSize: 10, fontWeight: '900', color: COLORS.textTertiary, letterSpacing: 1, marginBottom: 8 }}>
                  MASTER PROMPT
                </Text>
                <TextInput
                  value={tempPrompt}
                  onChangeText={setTempPrompt}
                  multiline
                  numberOfLines={10}
                  style={{
                    backgroundColor: 'black',
                    borderWidth: 1,
                    borderColor: COLORS.border,
                    borderRadius: 12,
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    color: COLORS.textSecondary,
                    fontSize: 10,
                    fontFamily: 'monospace',
                    textAlignVertical: 'top',
                  }}
                />
              </View>
            </ScrollView>

            <TouchableOpacity
              onPress={saveSettings}
              style={{
                backgroundColor: 'white',
                paddingVertical: 16,
                borderRadius: 12,
                alignItems: 'center',
                marginTop: 16,
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: '900', color: 'black', letterSpacing: 1 }}>
                SİSTEMİ KAYDET
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

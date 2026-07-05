import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Linking, ActivityIndicator, Image } from 'react-native';

const BACKEND_URL = 'http://54.232.189.113:3000/api/v1/kinetifuel/decidir';

interface Receita {
  title: string;
  image?: string;
  sourceUrl: string;
}

interface MacrosCalculados {
  pesoReferenciaKg?: number;
  carboFator?: number;
  proteinaFator?: number;
  carboidratosGramas?: number;
  proteinasGramas?: number;
}

interface DecisaoNutricionalResponse {
  cargaInternaTRIMP: number;
  faseIdentificada: string;
  macrosCalculados?: MacrosCalculados;
  receitas?: Receita[];
}

export default function IndexScreen() {
  const [loading, setLoading] = useState<boolean>(true);
  const [data, setData] = useState<DecisaoNutricionalResponse | null>(null);

  useEffect(() => {
    fetch(BACKEND_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        diasParaProva: 23, 
        zonaTreinoDia: 'Z4', 
        rpe: 8,
        tempoMinutos: 45
      })
    })
    .then((res) => res.json())
    .then((json) => {
      setData(json);
      setLoading(false);
    })
    .catch((err) => {
      console.error("Erro ao buscar dados:", err);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#00FF88" />
        <Text style={styles.loadingText}>Sincronizando MacroFlow e Engine...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>KinetiFuel OS</Text>
        <Text style={styles.subtitle}>Alimentação Tática Integrada</Text>
      </View>

      {data && data.faseIdentificada && (
        <View style={styles.body}>
          <View style={styles.phaseCard}>
            <Text style={styles.phaseTitle}>Status do Treinamento</Text>
            <Text style={styles.phaseName}>{data.faseIdentificada}</Text>
            <Text style={styles.trimpText}>Carga Interna (TRIMP): {data.cargaInternaTRIMP}</Text>
          </View>

          <View style={styles.macrosPanel}>
            <Text style={styles.sectionTitle}>Metas Diárias de Macros</Text>
            <View style={styles.macrosRow}>
                <View style={styles.macroBox}>
                    <Text style={styles.macroValue}>{data.macrosCalculados?.carboidratosGramas}g</Text>
                    <Text style={styles.macroLabel}>Carboidratos</Text>
                </View>
                <View style={styles.macroBox}>
                    <Text style={styles.macroValue}>{data.macrosCalculados?.proteinasGramas}g</Text>
                    <Text style={styles.macroLabel}>Proteínas</Text>
                </View>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Opções do Chef</Text>
          {data.receitas && data.receitas.map((receita: Receita, index: number) => (
            <View key={index} style={styles.recipeCard}>
              <Image source={{ uri: receita.image || receita.sourceUrl }} style={styles.recipeImage} />
              <View style={styles.recipeInfo}>
                <Text style={styles.recipeTitle}>{receita.title}</Text>
                <TouchableOpacity style={styles.btn} onPress={() => Linking.openURL(receita.sourceUrl)}>
                  <Text style={styles.btnText}>Acessar Receita</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A0A' },
  center: { flex: 1, backgroundColor: '#0A0A0A', justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: '#00FF88', marginTop: 16, fontWeight: 'bold' },
  header: { padding: 24, paddingTop: 60, backgroundColor: '#111111', borderBottomWidth: 1, borderBottomColor: '#222' },
  title: { color: '#00FF88', fontSize: 28, fontWeight: '900', letterSpacing: 1 },
  subtitle: { color: '#888', fontSize: 14, marginTop: 4 },
  body: { padding: 20 },
  phaseCard: { backgroundColor: '#1A1A1A', padding: 20, borderRadius: 12, borderLeftWidth: 4, borderLeftColor: '#00FF88', marginBottom: 24 },
  phaseTitle: { color: '#888', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase' },
  phaseName: { color: '#FFF', fontSize: 18, fontWeight: 'bold', marginTop: 8 },
  trimpText: { color: '#00FF88', fontSize: 14, marginTop: 8, fontWeight: '600' },
  macrosPanel: { marginBottom: 30 },
  sectionTitle: { color: '#FFF', fontSize: 20, fontWeight: 'bold', marginBottom: 16 },
  macrosRow: { flexDirection: 'row', justifyContent: 'space-between' },
  macroBox: { backgroundColor: '#1A1A1A', flex: 1, padding: 20, borderRadius: 12, alignItems: 'center', marginHorizontal: 4, borderWidth: 1, borderColor: '#333' },
  macroValue: { color: '#00FF88', fontSize: 28, fontWeight: '900' },
  macroLabel: { color: '#888', fontSize: 14, marginTop: 4, fontWeight: '600' },
  recipeCard: { backgroundColor: '#1A1A1A', borderRadius: 16, marginBottom: 20, overflow: 'hidden', borderWidth: 1, borderColor: '#333' },
  recipeImage: { width: '100%', height: 200 },
  recipeInfo: { padding: 20 },
  recipeTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
  btn: { backgroundColor: '#00FF88', padding: 16, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#0A0A0A', fontWeight: '900', fontSize: 16, textTransform: 'uppercase' }
});

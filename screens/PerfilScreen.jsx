import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function PerfilScreen() {
  return (
    <View style={styles.container}>
      <Ionicons name="person-circle-outline" size={90} color="#3B82F6" />
      <Text style={styles.name}>Usuário</Text>
      <Text style={styles.sub}>Perfil em breve...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F1521',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  name: {
    color: '#FFF',
    fontSize: 22,
    fontWeight: 'bold',
  },
  sub: {
    color: '#64748b',
    fontSize: 15,
  },
});
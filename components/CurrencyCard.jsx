import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Sparkline } from './Sparkline';

const CRYPTO_ICONS = {
  BTC: 'https://assets.coincap.io/assets/icons/btc@2x.png',
  ETH: 'https://assets.coincap.io/assets/icons/eth@2x.png',
  SOL: 'https://assets.coincap.io/assets/icons/sol@2x.png',
  XRP: 'https://assets.coincap.io/assets/icons/xrp@2x.png',
  BNB: 'https://assets.coincap.io/assets/icons/bnb@2x.png',
  LTC: 'https://assets.coincap.io/assets/icons/ltc@2x.png',
};

const FIAT_FLAGS = {
  USD: 'https://flagcdn.com/w40/us.png',
  EUR: 'https://flagcdn.com/w40/eu.png',
  GBP: 'https://flagcdn.com/w40/gb.png',
  JPY: 'https://flagcdn.com/w40/jp.png',
  CAD: 'https://flagcdn.com/w40/ca.png',
  AUD: 'https://flagcdn.com/w40/au.png',
};

function formatPrice(bid) {
  const v = parseFloat(bid);
  if (isNaN(v)) return 'R$ 0,00';
  if (v >= 1000) return `R$ ${Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
  if (v >= 1) return `R$ ${v.toFixed(2).replace('.', ',')}`;
  return `R$ ${v.toFixed(5).replace('.', ',')}`;
}

export function CurrencyCard({ data, onPress }) {
  const isPositive = parseFloat(data.pctChange) >= 0;
  const color = isPositive ? '#2ECC71' : '#E74C3C';
  const iconUri = CRYPTO_ICONS[data.code] ?? FIAT_FLAGS[data.code];

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.75}>
      <View style={styles.header}>
        <View style={styles.iconWrapper}>
          {iconUri && (
            <Image source={{ uri: iconUri }} style={styles.icon} resizeMode="cover" />
          )}
        </View>
        <Text style={styles.code}>{data.code}</Text>
      </View>

      <Text style={styles.name} numberOfLines={1}>{data.name.split('/')[0]}</Text>

      <Text style={styles.price} adjustsFontSizeToFit numberOfLines={1} minimumFontScale={0.6}>
        {formatPrice(data.bid)}
      </Text>

      <View style={styles.footer}>
        <Text style={[styles.percentage, { color }]}>
          {isPositive ? '+' : ''}{parseFloat(data.pctChange).toFixed(2)}%
        </Text>
        <Sparkline code={data.code} pctChange={data.pctChange} color={color} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48%',
    backgroundColor: '#1E2235',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  iconWrapper: {
    width: 28,
    height: 28,
    borderRadius: 14,
    overflow: 'hidden',
    marginRight: 8,
    backgroundColor: '#2A2E43',
  },
  icon: {
    width: 28,
    height: 28,
  },
  code: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  name: {
    color: '#8A8F9E',
    fontSize: 12,
    marginBottom: 8,
  },
  price: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  percentage: {
    fontSize: 13,
    fontWeight: '600',
  },
});
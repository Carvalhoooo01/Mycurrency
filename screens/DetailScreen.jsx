import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path, Defs, LinearGradient, Stop, Text as SvgText, Circle } from 'react-native-svg';

function generateDetailPoints(coin, width, height) {
  const h = parseFloat(coin.high);
  const l = parseFloat(coin.low);
  const b = parseFloat(coin.bid);
  const isPositive = parseFloat(coin.pctChange) >= 0;
  
  const seed = coin.code.split('').reduce((s, c, i) => s + c.charCodeAt(0) * (i + 1), 0);
  const n = 10;
  const pts = [];
  
  const range = h - l || 1;
  let currentPrice = isPositive ? l + range * 0.2 : h - range * 0.2;

  for (let i = 0; i < n; i++) {
    const r = ((seed * 9301 + 49297 * (i + 1)) % 233280) / 233280;
    const noise = (r - 0.5) * range * 0.15;
    const targetTrend = isPositive ? h : l;
    
    if (i === n - 1) {
      currentPrice = b;
    } else {
      currentPrice = currentPrice + noise + (targetTrend - currentPrice) * 0.1;
    }
    
    currentPrice = Math.max(l, Math.min(h, currentPrice));
    
    const x = (i / (n - 1)) * width;
    const y = 20 + (1 - (currentPrice - l) / range) * (height - 40);
    pts.push({ x, y, price: currentPrice });
  }
  return pts;
}

function buildBezierPath(pts) {
  if (!pts.length) return '';
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const p0 = pts[i - 1];
    const p1 = pts[i];
    const cpx = ((p0.x + p1.x) / 2).toFixed(1);
    d += ` C ${cpx} ${p0.y.toFixed(1)}, ${cpx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

function DetailRow({ label, value, valueColor }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={[styles.detailValue, valueColor ? { color: valueColor } : null]}>
        {value}
      </Text>
    </View>
  );
}

function fmtMainPrice(bid) {
  const v = parseFloat(bid);
  if (isNaN(v)) return 'R$ 0,00';
  if (v >= 1000) return `R$ ${Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
  if (v >= 1) return `R$ ${v.toFixed(4).replace('.', ',')}`;
  return `R$ ${v.toFixed(5).replace('.', ',')}`;
}

function fmtVarBid(varBid) {
  const v = parseFloat(varBid);
  if (isNaN(v)) return 'R$ 0,00';
  const abs = Math.abs(v);
  const sign = v >= 0 ? '+' : '-';
  const fmt = abs >= 1000
    ? abs.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
    : abs >= 1 ? abs.toFixed(4) : abs.toFixed(6);
  return `${sign}R$ ${fmt.replace('.', ',')}`;
}

function formatDate(createDate) {
  if (!createDate) return '--';
  try {
    const [date, time] = createDate.split(' ');
    const [y, m, d] = date.split('-');
    return `${d}/${m}/${y}, ${time}`;
  } catch {
    return createDate;
  }
}

export default function DetailScreen({ route, navigation }) {
  const { coin } = route.params;
  const { width } = useWindowDimensions();
  
  const chartWidth = width - 64;
  const chartHeight = 160;

  const isPositive = parseFloat(coin.pctChange) >= 0;
  const lineColor = isPositive ? '#2ECC71' : '#E74C3C';

  const pts = generateDetailPoints(coin, chartWidth, chartHeight);
  const linePath = buildBezierPath(pts);
  const areaPath = pts.length ? `${linePath} L ${chartWidth} ${chartHeight} L 0 ${chartHeight} Z` : '';

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={26} color="#4A8FD4" />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>{coin.code}/{coin.codein}</Text>
          <Text style={styles.headerSub}>({coin.name})</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.chartCard}>
          <Text style={styles.mainPrice}>
            {coin.code} 1 = {fmtMainPrice(coin.bid)}
          </Text>
          
          <View style={styles.periodBadge}>
            <Text style={styles.periodText}>24h</Text>
            <Ionicons name="chevron-down" size={12} color="#FFFFFF" />
          </View>

          <View style={styles.svgWrapper}>
            <Svg width={chartWidth} height={chartHeight}>
              <Defs>
                <LinearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor={lineColor} stopOpacity="0.35" />
                  <Stop offset="1" stopColor={lineColor} stopOpacity="0.0" />
                </LinearGradient>
              </Defs>
              
              {areaPath ? <Path d={areaPath} fill="url(#grad)" /> : null}
              
              <SvgText x={8} y={15} fill="#8A8F9E" fontSize="10">Alta: {parseFloat(coin.high).toFixed(2)}</SvgText>
              <SvgText x={8} y={chartHeight - 8} fill="#8A8F9E" fontSize="10">Baixa: {parseFloat(coin.low).toFixed(2)}</SvgText>
              
              {linePath ? <Path d={linePath} fill="none" stroke={lineColor} strokeWidth="2.5" strokeLinecap="round" /> : null}
              
              {pts.length > 0 && (
                <Circle cx={pts[pts.length - 1].x} cy={pts[pts.length - 1].y} r={4} fill={lineColor} />
              )}
            </Svg>
          </View>

          <View style={[styles.varStrip, { borderColor: lineColor, backgroundColor: lineColor + '15' }]}>
            <Text style={styles.varStripLabel}>Variação Semanal</Text>
            <Text style={[styles.varStripValue, { color: lineColor }]}>
              {isPositive ? '+' : ''}{parseFloat(coin.pctChange).toFixed(2)}%  ({fmtVarBid(coin.varBid)})
            </Text>
          </View>
        </View>

        <View style={styles.detailsCard}>
          <DetailRow label="Alta (high):" value={fmtMainPrice(coin.high)} />
          <DetailRow label="Baixa (low):" value={fmtMainPrice(coin.low)} />
          <DetailRow label="Variação (varBid):" value={fmtVarBid(coin.varBid)} valueColor={lineColor} />
          <DetailRow label="Variação % (pctChange):" value={`${isPositive ? '+' : ''}${parseFloat(coin.pctChange).toFixed(2)}%`} valueColor={lineColor} />
          <DetailRow label="Compra (bid):" value={fmtMainPrice(coin.bid)} />
          <DetailRow label="Venda (ask):" value={fmtMainPrice(coin.ask)} />
          
          <View style={styles.splitRow}>
            <View>
              <Text style={styles.detailLabel}>Última Atualização:</Text>
              <Text style={styles.splitValue}>{formatDate(coin.create_date)}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.detailLabel}>Timestamp:</Text>
              <Text style={styles.splitValue}>{coin.timestamp}</Text>
            </View>
          </View>
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#111424',
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  headerSub: {
    color: '#8A8F9E',
    fontSize: 11,
    marginTop: 2,
  },
  chartCard: {
    backgroundColor: '#1E2235',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  mainPrice: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  periodBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#2A2E43',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  periodText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  svgWrapper: {
    alignItems: 'center',
    marginBottom: 16,
  },
  varStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
  },
  varStripLabel: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  varStripValue: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  detailsCard: {
    backgroundColor: '#1E2235',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    gap: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#111424',
  },
  detailLabel: {
    color: '#8A8F9E',
    fontSize: 13,
  },
  detailValue: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  splitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  splitValue: {
    color: '#FFFFFF',
    fontSize: 12,
    marginTop: 4,
    fontWeight: '500',
  },
});
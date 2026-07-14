import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { calculateReynolds, flowRegime } from './src/reynolds';

const UNIT_SYSTEMS = {
  metric: { velocity: 'm/s', diameter: 'mm', temp: '°C' },
  us: { velocity: 'ft/s', diameter: 'in', temp: '°F' }
};

const parse = (value) => Number(String(value).replace(',', '.'));
const compact = (value) => {
  if (value >= 1e6) return value.toExponential(3).replace('e+', ' × 10^');
  return Math.round(value).toLocaleString('en-US');
};

function Segment({ value, onChange }) {
  return (
    <View style={styles.segment}>
      {[['metric', 'SI units'], ['us', 'US units']].map(([id, label]) => (
        <TouchableOpacity
          key={id}
          accessibilityRole="button"
          accessibilityState={{ selected: value === id }}
          onPress={() => onChange(id)}
          style={[styles.segmentButton, value === id && styles.segmentActive]}
        >
          <Text style={[styles.segmentText, value === id && styles.segmentTextActive]}>{label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

function Field({ label, unit, value, onChange, hint }) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputWrap}>
        <TextInput
          accessibilityLabel={`${label} in ${unit}`}
          keyboardType="decimal-pad"
          onChangeText={onChange}
          placeholder="0"
          placeholderTextColor="#91A4AE"
          style={styles.input}
          value={value}
        />
        <Text style={styles.unit}>{unit}</Text>
      </View>
      <Text style={styles.hint}>{hint}</Text>
    </View>
  );
}

export default function App() {
  const [system, setSystem] = useState('metric');
  const [velocity, setVelocity] = useState('1.5');
  const [diameter, setDiameter] = useState('50');
  const [temperature, setTemperature] = useState('20');
  const units = UNIT_SYSTEMS[system];

  const result = useMemo(() => {
    let v = parse(velocity);
    let d = parse(diameter);
    let t = parse(temperature);
    if (![v, d, t].every(Number.isFinite) || v <= 0 || d <= 0) return null;
    if (system === 'metric') d /= 1000;
    else {
      v *= 0.3048;
      d *= 0.0254;
      t = (t - 32) * 5 / 9;
    }
    if (t < 0 || t > 100) return null;
    return calculateReynolds({ velocity: v, diameter: d, tempC: t });
  }, [velocity, diameter, temperature, system]);

  const regime = result ? flowRegime(result.reynolds) : null;

  const switchSystem = (next) => {
    if (next === system) return;
    const v = parse(velocity), d = parse(diameter), t = parse(temperature);
    if ([v, d, t].every(Number.isFinite)) {
      if (next === 'us') {
        setVelocity((v / 0.3048).toFixed(2));
        setDiameter((d / 25.4).toFixed(2));
        setTemperature((t * 9 / 5 + 32).toFixed(1));
      } else {
        setVelocity((v * 0.3048).toFixed(2));
        setDiameter((d * 25.4).toFixed(1));
        setTemperature(((t - 32) * 5 / 9).toFixed(1));
      }
    }
    setSystem(next);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#F4FAFC" />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.hero}>
            <View style={styles.drop}><Text style={styles.dropText}>Re</Text></View>
            <Text style={styles.eyebrow}>FLUID FLOW TOOL</Text>
            <Text style={styles.title}>Water Reynolds{`\n`}Number</Text>
            <Text style={styles.subtitle}>See how water moves through a circular pipe.</Text>
          </View>

          <Segment value={system} onChange={switchSystem} />

          <View style={styles.card}>
            <Field label="Flow velocity" unit={units.velocity} value={velocity} onChange={setVelocity} hint="Average speed through the pipe" />
            <Field label="Inside diameter" unit={units.diameter} value={diameter} onChange={setDiameter} hint="Use the pipe's actual inner diameter" />
            <Field label="Water temperature" unit={units.temp} value={temperature} onChange={setTemperature} hint="Valid from 0–100 °C (32–212 °F)" />
          </View>

          {result ? (
            <View style={[styles.resultCard, { borderTopColor: regime.color }]}>
              <Text style={styles.resultLabel}>REYNOLDS NUMBER</Text>
              <Text adjustsFontSizeToFit numberOfLines={1} style={styles.resultNumber}>{compact(result.reynolds)}</Text>
              <View style={[styles.badge, { backgroundColor: `${regime.color}18` }]}>
                <View style={[styles.dot, { backgroundColor: regime.color }]} />
                <Text style={[styles.badgeText, { color: regime.color }]}>{regime.label} flow</Text>
              </View>
              <Text style={styles.regimeNote}>{regime.note}</Text>
              <View style={styles.divider} />
              <View style={styles.propertyRow}>
                <View><Text style={styles.propertyLabel}>Density</Text><Text style={styles.propertyValue}>{result.rho.toFixed(1)} kg/m³</Text></View>
                <View><Text style={styles.propertyLabel}>Dynamic viscosity</Text><Text style={styles.propertyValue}>{(result.mu * 1000).toFixed(3)} mPa·s</Text></View>
              </View>
            </View>
          ) : (
            <View style={styles.error}><Text style={styles.errorText}>Enter positive values and a water temperature between 0 and 100 °C.</Text></View>
          )}

          <View style={styles.scale}>
            <Text style={styles.scaleTitle}>FLOW REGIMES IN A PIPE</Text>
            <View style={styles.scaleBar}><View style={styles.laminar} /><View style={styles.transition} /><View style={styles.turbulent} /></View>
            <View style={styles.scaleLabels}><Text style={styles.scaleText}>Laminar{`\n`}0–2,300</Text><Text style={[styles.scaleText, styles.center]}>Transitional{`\n`}2,300–4,000</Text><Text style={[styles.scaleText, styles.right]}>Turbulent{`\n`}> 4,000</Text></View>
          </View>

          <Text style={styles.formula}>Re = ρvD / μ</Text>
          <Text style={styles.footer}>Water properties are interpolated by temperature. Results are for steady flow in a full, circular pipe.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 }, safe: { flex: 1, backgroundColor: '#F4FAFC' },
  content: { padding: 20, paddingBottom: 42, maxWidth: 640, width: '100%', alignSelf: 'center' },
  hero: { paddingTop: 18, paddingBottom: 24 },
  drop: { width: 52, height: 60, borderRadius: 28, borderBottomLeftRadius: 8, backgroundColor: '#087E8B', alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '45deg' }], marginBottom: 20 },
  dropText: { color: '#fff', fontSize: 17, fontWeight: '800', transform: [{ rotate: '-45deg' }] },
  eyebrow: { color: '#087E8B', fontSize: 12, fontWeight: '800', letterSpacing: 2.1, marginBottom: 8 },
  title: { color: '#12333F', fontSize: 38, lineHeight: 42, fontWeight: '800', letterSpacing: -1.2 },
  subtitle: { color: '#5E7680', fontSize: 16, lineHeight: 23, marginTop: 10 },
  segment: { flexDirection: 'row', backgroundColor: '#DFEDF1', padding: 4, borderRadius: 14, marginBottom: 16 },
  segmentButton: { flex: 1, paddingVertical: 11, alignItems: 'center', borderRadius: 11 },
  segmentActive: { backgroundColor: '#fff', shadowColor: '#12333F', shadowOpacity: 0.09, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  segmentText: { color: '#637B84', fontWeight: '700' }, segmentTextActive: { color: '#087E8B' },
  card: { backgroundColor: '#fff', borderRadius: 22, padding: 20, shadowColor: '#173B48', shadowOpacity: 0.07, shadowRadius: 18, shadowOffset: { width: 0, height: 7 }, elevation: 3 },
  fieldWrap: { marginBottom: 19 }, label: { color: '#234651', fontSize: 14, fontWeight: '700', marginBottom: 8 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: '#D5E4E8', borderRadius: 13, backgroundColor: '#FAFDFE' },
  input: { flex: 1, paddingHorizontal: 14, paddingVertical: Platform.OS === 'ios' ? 13 : 10, fontSize: 18, color: '#12333F', fontWeight: '600' },
  unit: { color: '#087E8B', fontWeight: '800', paddingHorizontal: 14 }, hint: { color: '#82969E', fontSize: 12, marginTop: 6 },
  resultCard: { marginTop: 16, backgroundColor: '#12333F', borderRadius: 22, borderTopWidth: 5, padding: 22 },
  resultLabel: { color: '#9AB1B9', fontSize: 11, fontWeight: '800', letterSpacing: 1.6 },
  resultNumber: { color: '#fff', fontSize: 46, lineHeight: 55, fontWeight: '800', letterSpacing: -1.4, marginVertical: 4 },
  badge: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', borderRadius: 999, paddingHorizontal: 11, paddingVertical: 7 },
  dot: { height: 8, width: 8, borderRadius: 4, marginRight: 7 }, badgeText: { fontWeight: '800', fontSize: 13 },
  regimeNote: { color: '#B7C8CE', marginTop: 9, fontSize: 13 }, divider: { height: 1, backgroundColor: '#31515C', marginVertical: 18 },
  propertyRow: { flexDirection: 'row', justifyContent: 'space-between' }, propertyLabel: { color: '#89A1AA', fontSize: 11, marginBottom: 4 }, propertyValue: { color: '#E9F4F6', fontSize: 13, fontWeight: '700' },
  error: { marginTop: 16, padding: 18, borderRadius: 16, backgroundColor: '#FFF1F2' }, errorText: { color: '#A33745', lineHeight: 20 },
  scale: { marginTop: 28 }, scaleTitle: { color: '#526E78', fontSize: 11, fontWeight: '800', letterSpacing: 1.4, marginBottom: 10 },
  scaleBar: { flexDirection: 'row', height: 8, borderRadius: 4, overflow: 'hidden' }, laminar: { flex: 4, backgroundColor: '#168AAD' }, transition: { flex: 3, backgroundColor: '#E09F3E' }, turbulent: { flex: 4, backgroundColor: '#D1495B' },
  scaleLabels: { flexDirection: 'row', marginTop: 7 }, scaleText: { flex: 1, color: '#6D838C', fontSize: 10, lineHeight: 14 }, center: { textAlign: 'center' }, right: { textAlign: 'right' },
  formula: { textAlign: 'center', color: '#31515C', fontSize: 19, fontWeight: '700', marginTop: 30 },
  footer: { color: '#7D929A', fontSize: 11, lineHeight: 16, textAlign: 'center', marginTop: 8, paddingHorizontal: 15 }
});

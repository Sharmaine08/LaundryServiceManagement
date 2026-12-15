import { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiRequest } from '../services/api';

const BLUE = '#1976D2';
const DARK = '#16324F';
const LIGHT_BLUE = '#EAF4FF';
const MUTED = '#718096';

type LaundryService = {
  id: number;
  name: string;
  description: string;
  price_per_kg: string;
  is_active: boolean;
};

const getServiceIcon = (name: string) => {
  if (name.includes('Regular')) return '🧺';
  if (name.includes('Fold')) return '👕';
  return '🫧';
};

export default function HomeScreen() {
  const [services, setServices] = useState<LaundryService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const showMessage = (message: string) => {
    Alert.alert('Laundry Service', message);
  };

  const loadServices = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await apiRequest('/services');

      const activeServices = (response.data || []).filter(
        (service: LaundryService) => service.is_active
      );

      setServices(activeServices);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load services.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" background-color="#FFFFFF" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>HELLO, CUSTOMER 👋</Text>
            <Text style={styles.headerTitle}>Fresh laundry,</Text>
            <Text style={styles.headerTitle}>happy life!</Text>
          </View>

          <TouchableOpacity
            style={styles.notificationButton}
            onPress={() =>
              showMessage('Your notifications will appear here.')
            }
          >
            <Text style={styles.notificationIcon}>🔔</Text>
            <View style={styles.notificationDot} />
          </TouchableOpacity>
        </View>

        {/* HERO BANNER */}
        <View style={styles.hero}>
          <View style={styles.heroTextContainer}>
            <Text style={styles.heroLabel}>LAUNDRY MADE EASY</Text>

            <Text style={styles.heroTitle}>
              Let us take care{'\n'}of your laundry!
            </Text>

            <Text style={styles.heroDescription}>
              Clean clothes, less stress. Leave the washing to us.
            </Text>

            <TouchableOpacity
              style={styles.heroButton}
              onPress={() =>
                showMessage('Your order form is coming next!')
              }
            >
              <Text style={styles.heroButtonText}>Order Now  →</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.heroEmoji}>🧺</Text>
          <View style={styles.bubbleOne} />
          <View style={styles.bubbleTwo} />
        </View>

        {/* QUICK INFORMATION */}
        <View style={styles.infoRow}>
          <View style={styles.infoCard}>
            <Text style={styles.infoIcon}>✨</Text>
            <Text style={styles.infoTitle}>Quality Wash</Text>
            <Text style={styles.infoSubtitle}>Fresh and clean</Text>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoIcon}>⏱️</Text>
            <Text style={styles.infoTitle}>Easy Tracking</Text>
            <Text style={styles.infoSubtitle}>Track your order</Text>
          </View>
        </View>

        {/* SERVICES */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Our Services</Text>
            <Text style={styles.sectionSubtitle}>
              Choose the service you need
            </Text>
          </View>

          <Text style={styles.seeAll}>
            {services.length} Services
          </Text>
        </View>

        {loading ? (
          <Text style={styles.loadingText}>
            Loading laundry services...
          </Text>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>

            <TouchableOpacity
              style={styles.retryButton}
              onPress={loadServices}
            >
              <Text style={styles.retryButtonText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        ) : services.length === 0 ? (
          <Text style={styles.loadingText}>
            No laundry services available.
          </Text>
        ) : (
          services.map((service) => (
            <TouchableOpacity
              key={service.id}
              style={styles.serviceCard}
              onPress={() =>
                showMessage(`${service.name} selected.`)
              }
            >
              <View style={styles.serviceIconBox}>
                <Text style={styles.serviceIcon}>
                  {getServiceIcon(service.name)}
                </Text>
              </View>

              <View style={styles.serviceDetails}>
                <Text style={styles.serviceName}>
                  {service.name}
                </Text>

                <Text style={styles.serviceDescription}>
                  {service.description}
                </Text>

                <Text style={styles.perKg}>
                  Price per kilogram
                </Text>
              </View>

              <View style={styles.priceContainer}>
                <Text style={styles.price}>
                  ₱{Number(service.price_per_kg).toFixed(0)}
                </Text>

                <Text style={styles.perKg}>/ kg</Text>
              </View>
            </TouchableOpacity>
          ))
        )}

        {/* ORDER TRACKING */}
        <View style={styles.trackingCard}>
          <View style={styles.trackingIconBox}>
            <Text style={styles.trackingIcon}>📦</Text>
          </View>

          <View style={styles.trackingText}>
            <Text style={styles.trackingTitle}>
              Track Your Laundry
            </Text>

            <Text style={styles.trackingDescription}>
              Check the latest status of your orders.
            </Text>
          </View>

          <TouchableOpacity
            onPress={() =>
              showMessage('Your order history will appear here.')
            }
          >
            <Text style={styles.arrow}>→</Text>
          </TouchableOpacity>
        </View>

        {/* FOOTER */}
        <Text style={styles.footer}>
          Thank you for choosing our laundry service! 💙
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 35,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  greeting: {
    fontSize: 11,
    fontWeight: '800',
    color: BLUE,
    letterSpacing: 1.2,
    marginBottom: 7,
  },
  headerTitle: {
    fontSize: 25,
    fontWeight: '800',
    color: DARK,
    lineHeight: 31,
  },
  notificationButton: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: LIGHT_BLUE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationIcon: {
    fontSize: 22,
  },
  notificationDot: {
    position: 'absolute',
    top: 10,
    right: 11,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF7043',
  },
  hero: {
    backgroundColor: BLUE,
    borderRadius: 22,
    padding: 22,
    minHeight: 220,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  heroTextContainer: {
    flex: 1,
    zIndex: 2,
  },
  heroLabel: {
    color: '#D8ECFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.1,
    marginBottom: 12,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '800',
    lineHeight: 29,
  },
  heroDescription: {
    color: '#E7F3FF',
    fontSize: 11,
    lineHeight: 17,
    marginTop: 9,
    maxWidth: 210,
  },
  heroButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 11,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignSelf: 'flex-start',
    marginTop: 16,
  },
  heroButtonText: {
    color: BLUE,
    fontSize: 12,
    fontWeight: '800',
  },
  heroEmoji: {
    fontSize: 66,
    marginLeft: -8,
    zIndex: 2,
  },
  bubbleOne: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: '#FFFFFF',
    opacity: 0.08,
    right: -25,
    top: -35,
  },
  bubbleTwo: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#FFFFFF',
    opacity: 0.08,
    right: 65,
    bottom: -50,
  },
  infoRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 27,
  },
  infoCard: {
    flex: 1,
    backgroundColor: '#F5F9FE',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#EDF3FA',
  },
  infoIcon: {
    fontSize: 23,
    marginBottom: 9,
  },
  infoTitle: {
    color: DARK,
    fontWeight: '800',
    fontSize: 12,
  },
  infoSubtitle: {
    color: MUTED,
    fontSize: 10,
    marginTop: 5,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    color: DARK,
    fontSize: 20,
    fontWeight: '800',
  },
  sectionSubtitle: {
    color: MUTED,
    fontSize: 11,
    marginTop: 5,
  },
  seeAll: {
    color: BLUE,
    fontWeight: '700',
    fontSize: 11,
  },
  serviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EAF0F6',
    borderRadius: 16,
    padding: 13,
    marginBottom: 11,
  },
  serviceIconBox: {
    width: 49,
    height: 49,
    borderRadius: 14,
    backgroundColor: LIGHT_BLUE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  serviceIcon: {
    fontSize: 25,
  },
  serviceDetails: {
    flex: 1,
    marginLeft: 12,
  },
  serviceName: {
    color: DARK,
    fontWeight: '800',
    fontSize: 13,
  },
  serviceDescription: {
    color: MUTED,
    fontSize: 10,
    marginTop: 4,
  },
  perKg: {
    color: MUTED,
    fontSize: 9,
    marginTop: 4,
  },
  priceContainer: {
    alignItems: 'flex-end',
  },
  price: {
    color: BLUE,
    fontSize: 18,
    fontWeight: '800',
  },
  trackingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderRadius: 16,
    padding: 15,
    marginTop: 12,
  },
  trackingIconBox: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  trackingIcon: {
    fontSize: 22,
  },
  trackingText: {
    flex: 1,
    marginLeft: 12,
  },
  trackingTitle: {
    fontSize: 13,
    color: DARK,
    fontWeight: '800',
  },
  trackingDescription: {
    color: MUTED,
    fontSize: 10,
    marginTop: 5,
  },
  arrow: {
    color: BLUE,
    fontSize: 24,
    fontWeight: '700',
    paddingHorizontal: 5,
  },
  footer: {
    color: MUTED,
    fontSize: 10,
    textAlign: 'center',
    marginTop: 25,
  },
  loadingText: {
    color: MUTED,
    fontSize: 13,
    textAlign: 'center',
    padding: 25,
  },
  errorContainer: {
    backgroundColor: '#FFF1F0',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  errorText: {
    color: '#D32F2F',
    fontSize: 12,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: BLUE,
    paddingVertical: 9,
    paddingHorizontal: 18,
    borderRadius: 8,
    marginTop: 12,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
  },
});

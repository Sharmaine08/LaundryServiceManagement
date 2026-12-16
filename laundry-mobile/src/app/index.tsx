import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  apiRequest,
  getToken,
  removeToken,
} from '../services/api';

const BLUE = '#2563A6';
const DARK = '#1D3557';
const MINT = '#E8F2FF';
const PALE = '#F5F9FF';
const MUTED = '#718096';
const LINE = '#DFE9F5';
const WHITE = '#FFFFFF';
const RED = '#C65353';
const RED_LIGHT = '#FFF0EF';
const GOLD = '#A87927';

type Service = {
  id: number;
  name: string;
  description: string;
  price_per_kg: string;
  is_active: boolean;
};

type Order = {
  id: number;
  order_code: string;
  status: string;
  estimated_weight: number | null;
  actual_weight: number | null;
  total_price: number | null;
  notes: string | null;
  service?: {
    name: string;
    price_per_kg: string;
  };
  laundry_service?: {
    name: string;
    price_per_kg: string;
  };
  status_histories?: {
    id: number;
    status: string;
    remarks: string | null;
    created_at: string;
  }[];
};

type NotificationItem = {
  id: string;
  data?: {
    title?: string;
    message?: string;
    order_code?: string;
  };
  read_at?: string | null;
};

type Tab = 'home' | 'orders' | 'notifications' | 'profile';

const STATUS_STEPS = [
  'Pending Drop-off',
  'Received at Shop',
  'Washing',
  'Drying',
  'Folding',
  'Ready for Pickup',
  'Received by Customer',
];

export default function HomeScreen() {
  const [authenticated, setAuthenticated] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [customerName, setCustomerName] = useState('');

  const [services, setServices] = useState<Service[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const [tab, setTab] = useState<Tab>('home');
  const [showOrderForm, setShowOrderForm] = useState(false);

  const [selectedService, setSelectedService] = useState<number | null>(null);
  const [weight, setWeight] = useState('');
  const [notes, setNotes] = useState('');

  const [loading, setLoading] = useState(true);
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    checkAuthentication();
  }, []);

  async function checkAuthentication() {
    const token = await getToken();

    if (token) {
      setAuthenticated(true);
      await loadDashboard();
    } else {
      setLoading(false);
    }
  }

  async function loadDashboard() {
    try {
      setLoading(true);

      const [serviceResponse, orderResponse] = await Promise.all([
        apiRequest('/services'),
        apiRequest('/orders'),
      ]);

      setServices(serviceResponse.data || []);
      setOrders(orderResponse.data || []);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unable to load your data.';

      setMessage(errorMessage);

      if (
        errorMessage.toLowerCase().includes('unauthenticated') ||
        errorMessage.toLowerCase().includes('token')
      ) {
        await removeToken();
        setAuthenticated(false);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleAuthentication() {
    try {
      setSubmitting(true);
      setMessage('');

      if (!email.trim() || !password) {
        setMessage('Please enter your email and password.');
        return;
      }

      let response;

      if (authMode === 'register') {
        if (!name.trim()) {
          setMessage('Please enter your name.');
          return;
        }

        if (password !== passwordConfirmation) {
          setMessage('Your passwords do not match.');
          return;
        }

        response = await apiRequest('/register', 'POST', {
          name: name.trim(),
          email: email.trim(),
          password,
          password_confirmation: passwordConfirmation,
        });
      } else {
        response = await apiRequest('/login', 'POST', {
          email: email.trim(),
          password,
        });
      }

      if (response.success) {
        setAuthenticated(true);
        setCustomerName(
          response.data?.user?.name || name.trim() || 'Laundry Customer'
        );
        setPassword('');
        setPasswordConfirmation('');
        setTab('home');
        await loadDashboard();
      }
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Authentication failed.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function submitOrder() {
    if (!selectedService) {
      setMessage('Please select a laundry service.');
      return;
    }

    if (weight.trim() && (!Number.isFinite(Number(weight)) || Number(weight) <= 0)) {
      setMessage('Please enter a valid estimated weight.');
      return;
    }

    try {
      setSubmitting(true);
      setMessage('');

      const body: {
        laundry_service_id: number;
        estimated_weight?: number;
        notes?: string;
      } = {
        laundry_service_id: selectedService,
      };

      if (weight.trim()) {
        body.estimated_weight = Number(weight);
      }

      if (notes.trim()) {
        body.notes = notes.trim();
      }

      const response = await apiRequest('/orders', 'POST', body);

      setShowOrderForm(false);
      setSelectedService(null);
      setWeight('');
      setNotes('');
      setTab('orders');
      setMessage(response.message || 'Your order was submitted successfully.');

      await loadDashboard();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Unable to submit order.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function cancelOrder(orderId: number) {
    try {
      setSubmitting(true);
      setMessage('');

      const response = await apiRequest(
        `/orders/${orderId}/cancel`,
        'PATCH'
      );

      setMessage(response.message || 'Order cancelled.');
      await loadDashboard();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Unable to cancel order.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function loadNotifications() {
    try {
      setNotificationLoading(true);

      const response = await apiRequest('/notifications');
      const data = response.data;

      setNotifications(
        Array.isArray(data) ? data : data?.notifications || []
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Unable to load notifications.'
      );
    } finally {
      setNotificationLoading(false);
    }
  }

  async function markNotificationRead(id: string) {
    try {
      await apiRequest(`/notifications/${id}/read`, 'PATCH');
      await loadNotifications();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Unable to update notification.'
      );
    }
  }

  async function logout() {
    try {
      await apiRequest('/logout', 'POST');
    } catch {
    }

    await removeToken();

    setAuthenticated(false);
    setCustomerName('');
    setTab('home');
    setOrders([]);
    setServices([]);
    setNotifications([]);
    setMessage('You have logged out.');
  }

  function showTab(nextTab: Tab) {
    setMessage('');
    setTab(nextTab);

    if (nextTab === 'notifications') {
      loadNotifications();
    }

    if (nextTab === 'orders' || nextTab === 'home') {
      loadDashboard();
    }
  }

  function getStatusColor(status: string) {
    if (status === 'Cancelled') return RED;
    if (
      status === 'Ready for Pickup' ||
      status === 'Received by Customer'
    ) {
      return BLUE;
    }
    return GOLD;
  }

  function getServiceName(order: Order) {
    return order.service?.name || order.laundry_service?.name || 'Laundry Service';
  }

  const unreadCount = notifications.filter((item) => !item.read_at).length;

  if (loading && !authenticated) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.loadingEmoji}>🧺</Text>
        <ActivityIndicator size="large" color={BLUE} />
        <Text style={styles.loadingText}>Preparing your fresh experience...</Text>
      </SafeAreaView>
    );
  }

  //login and registration
  if (!authenticated) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content"  />

        <ScrollView
          contentContainerStyle={styles.authContainer}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.authBrandArea}>
            <View style={styles.authLogoCircle}>
              <Text style={styles.authLogo}>🧺</Text>
            </View>

            <Text style={styles.brand}>Fresh Laundry</Text>
            <Text style={styles.authSubtitle}>
              A little care for your everyday wear.
            </Text>
          </View>

          <View style={styles.authCard}>
            <Text style={styles.authTitle}>
              {authMode === 'login' ? 'Welcome back!' : 'Join Fresh Laundry'}
            </Text>

            <Text style={styles.authDescription}>
              {authMode === 'login'
                ? 'Sign in to check your laundry and orders.'
                : 'Create your account and enjoy easy laundry service.'}
            </Text>

            {authMode === 'register' && (
              <>
                <Text style={styles.fieldLabel}>Full name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your full name"
                  placeholderTextColor={MUTED}
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                />
              </>
            )}

            <Text style={styles.fieldLabel}>Email address</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              placeholderTextColor={MUTED}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Text style={styles.fieldLabel}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your password"
              placeholderTextColor={MUTED}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            {authMode === 'register' && (
              <>
                <Text style={styles.fieldLabel}>Confirm password</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Confirm your password"
                  placeholderTextColor={MUTED}
                  value={passwordConfirmation}
                  onChangeText={setPasswordConfirmation}
                  secureTextEntry
                />
              </>
            )}

            {!!message && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{message}</Text>
              </View>
            )}

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleAuthentication}
              disabled={submitting}
              activeOpacity={0.85}
            >
              {submitting ? (
                <ActivityIndicator color={WHITE} />
              ) : (
                <Text style={styles.primaryButtonText}>
                  {authMode === 'login' ? 'Sign In' : 'Create Account'}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setMessage('');
                setAuthMode(authMode === 'login' ? 'register' : 'login');
              }}
            >
              <Text style={styles.switchAuth}>
                {authMode === 'login'
                  ? "Don't have an account? Create one"
                  : 'Already have an account? Sign in'}
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.authFooter}>
            FRESH CLOTHES. FRESH START.
          </Text>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      {/* TOP HEADER */}
      <View style={styles.topHeader}>
        <View style={styles.headerBrandRow}>
          <View style={styles.smallLogo}>
            <Text style={styles.smallLogoText}>👕</Text>
          </View>

          <View>
            <Text style={styles.greeting}>FRESH LAUNDRY</Text>
            <Text style={styles.headerTitle}>
              Hello, {customerName ? customerName.split(' ')[0] : 'there'}!
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.notificationButton}
          onPress={() => showTab('notifications')}
          activeOpacity={0.8}
        >
          <Text style={styles.notificationIcon}>♧</Text>
          {unreadCount > 0 && <View style={styles.notificationDot} />}
        </TouchableOpacity>
      </View>

      {!!message && (
        <TouchableOpacity
          style={styles.messageBox}
          onPress={() => setMessage('')}
          activeOpacity={0.9}
        >
          <Text style={styles.message}>{message}</Text>
          <Text style={styles.dismiss}>×</Text>
        </TouchableOpacity>
      )}

      {/* MAIN CONTENT */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* HOME */}
        {tab === 'home' && (
          <>
            <View style={styles.hero}>
              <View style={styles.heroTextArea}>
                <Text style={styles.heroLabel}>A FRESHER WAY TO WASH</Text>
                <Text style={styles.heroTitle}>
                  Laundry day,{'\n'}made easier.
                </Text>
                <Text style={styles.heroDescription}>
                  Leave the washing to us. Enjoy more time for yourself.
                </Text>

                <TouchableOpacity
                  style={styles.heroButton}
                  onPress={() => {
                    setMessage('');
                    setSelectedService(null);
                    setShowOrderForm(true);
                  }}
                  activeOpacity={0.85}
                >
                  <Text style={styles.heroButtonText}>Place an Order</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.heroIllustration}>
                <Text style={styles.heroEmoji}>👕</Text>
                <Text style={styles.heroSparkle}>✦</Text>
              </View>
            </View>

            <View style={styles.featureRow}>
              <View style={styles.featureCard}>
                <View style={styles.featureIconCircle}>
                  <Text style={styles.featureIcon}>✦</Text>
                </View>
                <Text style={styles.featureTitle}>Quality Care</Text>
                <Text style={styles.featureSubtitle}>Clean and fresh</Text>
              </View>

              <View style={styles.featureCard}>
                <View style={styles.featureIconCircle}>
                  <Text style={styles.featureIcon}>✓</Text>
                </View>
                <Text style={styles.featureTitle}>Easy Tracking</Text>
                <Text style={styles.featureSubtitle}>Follow your order</Text>
              </View>
            </View>

            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>Our Services</Text>
                <Text style={styles.sectionSubtitle}>
                  Find the right care for your clothes.
                </Text>
              </View>
              <Text style={styles.countText}>
                {services.length} available
              </Text>
            </View>

            {services.map((service, index) => (
              <TouchableOpacity
                key={service.id}
                style={styles.serviceCard}
                onPress={() => {
                  setSelectedService(service.id);
                  setShowOrderForm(true);
                  setMessage('');
                }}
                activeOpacity={0.85}
              >
                <View
                  style={[
                    styles.serviceIconBox,
                    index % 2 === 1 && styles.serviceIconBoxAlt,
                  ]}
                >
                  <Text style={styles.serviceIcon}>
                    {index === 0 ? '🫧' : index === 1 ? '💧' : '👕'}
                  </Text>
                </View>

                <View style={styles.serviceDetails}>
                  <Text style={styles.serviceName}>{service.name}</Text>
                  <Text style={styles.serviceDescription} numberOfLines={2}>
                    {service.description}
                  </Text>
                  <Text style={styles.perKg}>PRICE PER KG</Text>
                </View>

                <View style={styles.priceContainer}>
                  <Text style={styles.price}>
                    ₱{Number(service.price_per_kg).toFixed(2)}
                  </Text>
                  <Text style={styles.priceUnit}>/ kg</Text>
                </View>
              </TouchableOpacity>
            ))}

            {services.length === 0 && (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyEmoji}>🫧</Text>
                <Text style={styles.emptyText}>
                  No laundry services are available right now.
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={styles.trackingCard}
              onPress={() => showTab('orders')}
              activeOpacity={0.85}
            >
              <View style={styles.trackingIconBox}>
                <Text style={styles.trackingIcon}>📋</Text>
              </View>
              <View style={styles.trackingText}>
                <Text style={styles.trackingTitle}>Your Laundry Orders</Text>
                <Text style={styles.trackingDescription}>
                  View and track your laundry progress.
                </Text>
              </View>
              <Text style={styles.arrow}>›</Text>
            </TouchableOpacity>

            <View style={styles.tipCard}>
              <Text style={styles.tipIcon}>💡</Text>
              <View style={styles.tipTextArea}>
                <Text style={styles.tipTitle}>A little reminder</Text>
                <Text style={styles.tipDescription}>
                  Bring your laundry to the shop. Our staff will confirm its
                  actual weight and final price.
                </Text>
              </View>
            </View>
          </>
        )}

        {/* ORDERS */}
        {tab === 'orders' && (
          <>
            <Text style={styles.pageTitle}>My Orders</Text>
            <Text style={styles.pageDescription}>
              Keep an eye on your laundry journey.
            </Text>

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => {
                setSelectedService(null);
                setShowOrderForm(true);
              }}
              activeOpacity={0.85}
            >
              <Text style={styles.primaryButtonText}>+ Place New Order</Text>
            </TouchableOpacity>

            {loading ? (
              <ActivityIndicator color={BLUE} style={styles.loader} />
            ) : orders.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyEmoji}>👕</Text>
                <Text style={styles.emptyTitle}>No orders yet</Text>
                <Text style={styles.emptyText}>
                  Your laundry orders will appear here once you place one.
                </Text>
              </View>
            ) : (
              orders.map((order) => {
                const currentStep = STATUS_STEPS.indexOf(order.status);
                const isCancelled = order.status === 'Cancelled';

                return (
                  <View key={order.id} style={styles.orderCard}>
                    <View style={styles.orderHeader}>
                      <View>
                        <Text style={styles.orderCodeLabel}>ORDER NUMBER</Text>
                        <Text style={styles.orderCode}>{order.order_code}</Text>
                      </View>

                      <View
                        style={[
                          styles.statusPill,
                          { backgroundColor: isCancelled ? RED_LIGHT : MINT },
                        ]}
                      >
                        <Text
                          style={[
                            styles.status,
                            { color: getStatusColor(order.status) },
                          ]}
                        >
                          {order.status}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.orderDivider} />

                    <Text style={styles.orderService}>
                      {getServiceName(order)}
                    </Text>

                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Estimated weight</Text>
                      <Text style={styles.detailValue}>
                        {order.estimated_weight ?? 'Not provided'} kg
                      </Text>
                    </View>

                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Actual weight</Text>
                      <Text style={styles.detailValue}>
                        {order.actual_weight != null
                          ? `${order.actual_weight} kg`
                          : 'Not confirmed'}
                      </Text>
                    </View>

                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Total price</Text>
                      <Text style={styles.priceDetail}>
                        {order.total_price != null
                          ? `₱${Number(order.total_price).toFixed(2)}`
                          : 'To be confirmed'}
                      </Text>
                    </View>

                    {!isCancelled && (
                      <View style={styles.progressBox}>
                        <Text style={styles.historyTitle}>Order Progress</Text>

                        {STATUS_STEPS.map((step, index) => {
                          const completed = currentStep >= index;

                          return (
                            <View key={step} style={styles.progressItem}>
                              <View style={styles.progressLineArea}>
                                <View
                                  style={[
                                    styles.progressDot,
                                    completed && styles.progressDotActive,
                                  ]}
                                />
                                {index !== STATUS_STEPS.length - 1 && (
                                  <View
                                    style={[
                                      styles.progressLine,
                                      currentStep > index &&
                                        styles.progressLineActive,
                                    ]}
                                  />
                                )}
                              </View>

                              <Text
                                style={[
                                  styles.progressText,
                                  completed && styles.progressTextActive,
                                ]}
                              >
                                {step}
                              </Text>
                              {order.status === step && (
                                <Text style={styles.currentLabel}>CURRENT</Text>
                              )}
                            </View>
                          );
                        })}
                      </View>
                    )}

                    {(order.status_histories || []).length > 0 && (
                      <View style={styles.historyBox}>
                        <Text style={styles.historyTitle}>Status Updates</Text>

                        {(order.status_histories || []).map((history) => (
                          <View key={history.id} style={styles.historyItem}>
                            <View style={styles.historyBullet} />
                            <View style={styles.historyContent}>
                              <Text style={styles.historyStatus}>
                                {history.status}
                              </Text>
                              {!!history.remarks && (
                                <Text style={styles.historyRemarks}>
                                  {history.remarks}
                                </Text>
                              )}
                            </View>
                          </View>
                        ))}
                      </View>
                    )}

                    {order.status === 'Pending Drop-off' && (
                      <TouchableOpacity
                        style={styles.cancelButton}
                        onPress={() => cancelOrder(order.id)}
                        disabled={submitting}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.cancelButtonText}>
                          Cancel Order
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                );
              })
            )}
          </>
        )}

        {/* NOTIFICATIONS */}
        {tab === 'notifications' && (
          <>
            <Text style={styles.pageTitle}>Notifications</Text>
            <Text style={styles.pageDescription}>
              Updates about your laundry orders.
            </Text>

            {notificationLoading ? (
              <ActivityIndicator color={BLUE} style={styles.loader} />
            ) : notifications.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyEmoji}>🔔</Text>
                <Text style={styles.emptyTitle}>All quiet for now</Text>
                <Text style={styles.emptyText}>
                  Your order updates and notifications will appear here.
                </Text>
              </View>
            ) : (
              notifications.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.notificationCard,
                    !item.read_at && styles.unreadNotification,
                  ]}
                  onPress={() =>
                    !item.read_at && markNotificationRead(item.id)
                  }
                  activeOpacity={0.85}
                >
                  <View style={styles.notificationCardIcon}>
                    <Text style={styles.notificationCardEmoji}>🫧</Text>
                  </View>

                  <View style={styles.notificationContent}>
                    <View style={styles.notificationTitleRow}>
                      <Text style={styles.notificationTitle}>
                        {item.data?.title || 'Laundry Update'}
                      </Text>
                      {!item.read_at && <View style={styles.unreadDot} />}
                    </View>

                    <Text style={styles.notificationMessage}>
                      {item.data?.message || 'You have a new order update.'}
                    </Text>

                    {!!item.data?.order_code && (
                      <Text style={styles.notificationOrder}>
                        Order: {item.data.order_code}
                      </Text>
                    )}

                    <Text style={styles.readStatus}>
                      {item.read_at ? 'Read' : 'Tap to mark as read'}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </>
        )}

        {/* PROFILE */}
        {tab === 'profile' && (
          <>
            <Text style={styles.pageTitle}>My Profile</Text>
            <Text style={styles.pageDescription}>
              Your Fresh Laundry account.
            </Text>

            <View style={styles.profileCard}>
              <View style={styles.profileAvatar}>
                <Text style={styles.profileIcon}>👤</Text>
              </View>

              <Text style={styles.profileName}>
                {customerName || 'Laundry Customer'}
              </Text>

              <Text style={styles.profileDescription}>
                Fresh Laundry Customer
              </Text>

              <View style={styles.profileDivider} />

              <View style={styles.profileInfoRow}>
                <Text style={styles.profileInfoLabel}>Account type</Text>
                <Text style={styles.profileInfoValue}>Customer</Text>
              </View>

              <View style={styles.profileInfoRow}>
                <Text style={styles.profileInfoLabel}>Total orders</Text>
                <Text style={styles.profileInfoValue}>{orders.length}</Text>
              </View>
            </View>

            <View style={styles.profileNote}>
              <Text style={styles.profileNoteIcon}>🌿</Text>
              <Text style={styles.profileNoteText}>
                Thank you for choosing Fresh Laundry. We're happy to care for
                your clothes!
              </Text>
            </View>

            <TouchableOpacity
              style={styles.logoutButton}
              onPress={logout}
              activeOpacity={0.85}
            >
              <Text style={styles.logoutText}>Log Out</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>

      {/* ORDER FORM */}
      {showOrderForm && (
        <View style={styles.formOverlay}>
          <TouchableOpacity
            style={styles.overlayBackground}
            activeOpacity={1}
            onPress={() => setShowOrderForm(false)}
          />

          <View style={styles.formSheet}>
            <View style={styles.sheetHandle} />

            <ScrollView
              contentContainerStyle={styles.formContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.formHeader}>
                <View>
                  <Text style={styles.formEyebrow}>FRESH LAUNDRY</Text>
                  <Text style={styles.formTitle}>Place an Order</Text>
                </View>

                <TouchableOpacity
                  style={styles.closeButtonCircle}
                  onPress={() => setShowOrderForm(false)}
                >
                  <Text style={styles.closeButton}>×</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.formDescription}>
                Choose your preferred service and provide your estimated
                laundry weight.
              </Text>

              <Text style={styles.fieldLabel}>SELECT A SERVICE</Text>

              {services.map((service) => (
                <TouchableOpacity
                  key={service.id}
                  style={[
                    styles.selectService,
                    selectedService === service.id && styles.selectedService,
                  ]}
                  onPress={() => setSelectedService(service.id)}
                  activeOpacity={0.85}
                >
                  <View style={styles.selectServiceIcon}>
                    <Text style={styles.selectServiceEmoji}>🫧</Text>
                  </View>

                  <View style={styles.selectServiceDetails}>
                    <Text style={styles.serviceName}>{service.name}</Text>
                    <Text style={styles.perKg}>
                      ₱{Number(service.price_per_kg).toFixed(2)} per kg
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.radioCircle,
                      selectedService === service.id &&
                        styles.radioCircleSelected,
                    ]}
                  >
                    {selectedService === service.id && (
                      <View style={styles.radioInner} />
                    )}
                  </View>
                </TouchableOpacity>
              ))}

              <Text style={styles.fieldLabel}>ESTIMATED WEIGHT (KG)</Text>
              <TextInput
                style={styles.input}
                placeholder="Example: 5"
                placeholderTextColor={MUTED}
                value={weight}
                onChangeText={setWeight}
                keyboardType="decimal-pad"
              />

              <Text style={styles.fieldLabel}>NOTES (OPTIONAL)</Text>
              <TextInput
                style={[styles.input, styles.notesInput]}
                placeholder="Any special instructions?"
                placeholderTextColor={MUTED}
                value={notes}
                onChangeText={setNotes}
                multiline
              />

              {selectedService && weight.trim() &&
                Number.isFinite(Number(weight)) &&
                Number(weight) > 0 && (
                  <View style={styles.estimateCard}>
                    <Text style={styles.estimateLabel}>ESTIMATED TOTAL</Text>
                    <Text style={styles.estimatePrice}>
                      ₱
                      {(
                        Number(weight) *
                        Number(
                          services.find((s) => s.id === selectedService)
                            ?.price_per_kg || 0
                        )
                      ).toFixed(2)}
                    </Text>
                    <Text style={styles.estimateHint}>
                      Final price will depend on the actual weight confirmed
                      by staff.
                    </Text>
                  </View>
                )}

              <View style={styles.formHintBox}>
                <Text style={styles.formHintIcon}>ℹ️</Text>
                <Text style={styles.formHint}>
                  Please bring your laundry to the shop. Our staff will weigh
                  your clothes and confirm the final price.
                </Text>
              </View>

              <TouchableOpacity
                style={styles.primaryButton}
                onPress={submitOrder}
                disabled={submitting}
                activeOpacity={0.85}
              >
                {submitting ? (
                  <ActivityIndicator color={WHITE} />
                ) : (
                  <Text style={styles.primaryButtonText}>
                    Submit Laundry Order
                  </Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      )}

      {/* BOTTOM NAVIGATION */}
      <View style={styles.bottomNav}>
        <NavButton
          icon="⌂"
          label="Home"
          active={tab === 'home'}
          onPress={() => showTab('home')}
        />

        <NavButton
          icon="▤"
          label="Orders"
          active={tab === 'orders'}
          onPress={() => showTab('orders')}
        />

        <NavButton
          icon="♧"
          label="Alerts"
          active={tab === 'notifications'}
          onPress={() => showTab('notifications')}
        />

        <NavButton
          icon="○"
          label="Profile"
          active={tab === 'profile'}
          onPress={() => showTab('profile')}
        />
      </View>
    </SafeAreaView>
  );
}

// BOTTOM NAVIGATION BUTTON
function NavButton({
  icon,
  label,
  active,
  onPress,
}: {
  icon: string;
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={styles.navButton}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <Text style={[styles.navIcon, active && styles.navIconActive]}>
        {icon}
      </Text>
      <Text style={[styles.navLabel, active && styles.navLabelActive]}>
        {label}
      </Text>
      {active && <View style={styles.navActiveLine} />}
    </TouchableOpacity>
  );
}

// STYLES
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: WHITE,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: PALE,
  },
  loadingEmoji: {
    fontSize: 48,
    marginBottom: 18,
  },
  loadingText: {
    color: MUTED,
    marginTop: 13,
    fontSize: 13,
  },

  // AUTHENTICATION
  authContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: PALE,
  },
  authBrandArea: {
    alignItems: 'center',
    marginBottom: 30,
  },
  authLogoCircle: {
    width: 88,
    height: 88,
    borderRadius: 28,
    backgroundColor: MINT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  authLogo: {
    fontSize: 47,
  },
  brand: {
    color: DARK,
    fontSize: 29,
    fontWeight: '800',
    marginTop: 15,
  },
  authSubtitle: {
    color: MUTED,
    fontSize: 13,
    marginTop: 6,
  },
  authCard: {
    backgroundColor: WHITE,
    padding: 22,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: LINE,
    elevation: 3,
    shadowColor: '#173D30',
    shadowOpacity: 0.06,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 5 },
  },
  authTitle: {
    fontSize: 24,
    color: DARK,
    fontWeight: '800',
  },
  authDescription: {
    color: MUTED,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 7,
    marginBottom: 20,
  },
  authFooter: {
    textAlign: 'center',
    color: MUTED,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2,
    marginTop: 25,
  },

  // HEADER
  topHeader: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: WHITE,
  },
  headerBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  smallLogo: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: MINT,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 11,
  },
  smallLogoText: {
    fontSize: 23,
  },
  greeting: {
    color: BLUE,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  headerTitle: {
    color: DARK,
    fontSize: 20,
    fontWeight: '800',
    marginTop: 3,
  },
  notificationButton: {
    backgroundColor: PALE,
    borderWidth: 1,
    borderColor: LINE,
    width: 43,
    height: 43,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationIcon: {
    fontSize: 24,
    color: BLUE,
  },
  notificationDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: RED,
  },

  // MAIN CONTENT
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 9,
    paddingBottom: 30,
    backgroundColor: WHITE,
  },
  hero: {
    backgroundColor: BLUE,
    borderRadius: 23,
    padding: 21,
    minHeight: 225,
    overflow: 'hidden',
    marginBottom: 17,
    flexDirection: 'row',
  },
  heroTextArea: {
    flex: 1,
    zIndex: 1,
  },
  heroLabel: {
    color: '#C5E9D9',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.3,
  },
  heroTitle: {
    color: WHITE,
    fontSize: 27,
    lineHeight: 34,
    fontWeight: '800',
    marginTop: 12,
  },
  heroDescription: {
    color: '#E1F2E9',
    fontSize: 11,
    lineHeight: 17,
    marginTop: 8,
    maxWidth: 210,
  },
  heroButton: {
    backgroundColor: WHITE,
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignSelf: 'flex-start',
    marginTop: 17,
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroButtonText: {
    color: BLUE,
    fontSize: 11,
    fontWeight: '800',
  },
  heroButtonArrow: {
    color: BLUE,
    fontSize: 16,
    fontWeight: '800',
    marginLeft: 9,
  },
  heroIllustration: {
    width: 82,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: -8,
  },
 heroEmoji: {
  fontSize: 72,
},
heroSparkle: {
  color: '#DCEBFF',
  fontSize: 22,
  position: 'absolute',
  top: 35,
  right: 0,
},

  // FEATURE CARDS
  featureRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 26,
  },
  featureCard: {
    flex: 1,
    backgroundColor: PALE,
    borderWidth: 1,
    borderColor: LINE,
    borderRadius: 16,
    padding: 13,
  },
  featureIconCircle: {
    width: 33,
    height: 33,
    borderRadius: 11,
    backgroundColor: MINT,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 9,
  },
  featureIcon: {
    color: BLUE,
    fontSize: 18,
    fontWeight: '800',
  },
  featureTitle: {
    color: DARK,
    fontSize: 12,
    fontWeight: '800',
  },
  featureSubtitle: {
    color: MUTED,
    fontSize: 10,
    marginTop: 4,
  },

  // SECTION HEADERS
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 13,
  },
  sectionTitle: {
    color: DARK,
    fontSize: 19,
    fontWeight: '800',
  },
  sectionSubtitle: {
    color: MUTED,
    fontSize: 11,
    marginTop: 5,
  },
  countText: {
    color: BLUE,
    fontSize: 10,
    fontWeight: '800',
  },

  // SERVICES
  serviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: WHITE,
    borderWidth: 1,
    borderColor: LINE,
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
  },
  serviceIconBox: {
    width: 47,
    height: 47,
    borderRadius: 14,
    backgroundColor: MINT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  serviceIconBoxAlt: {
    backgroundColor: '#EAF3F7',
  },
  serviceIcon: {
    fontSize: 23,
  },
  serviceDetails: {
    flex: 1,
    marginLeft: 11,
    marginRight: 5,
  },
  serviceName: {
    color: DARK,
    fontSize: 12,
    fontWeight: '800',
  },
  serviceDescription: {
    color: MUTED,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 4,
  },
  perKg: {
    color: MUTED,
    fontSize: 9,
    marginTop: 5,
  },
  priceContainer: {
    alignItems: 'flex-end',
    marginLeft: 4,
  },
  price: {
    color: BLUE,
    fontSize: 15,
    fontWeight: '800',
  },
  priceUnit: {
    color: MUTED,
    fontSize: 10,
    marginTop: 2,
  },

  // TRACKING AND TIPS
  trackingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: MINT,
    padding: 14,
    borderRadius: 16,
    marginTop: 13,
  },
  trackingIconBox: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: WHITE,
    justifyContent: 'center',
    alignItems: 'center',
  },
  trackingIcon: {
    fontSize: 22,
  },
  trackingText: {
    flex: 1,
    marginLeft: 11,
  },
  trackingTitle: {
    color: DARK,
    fontSize: 12,
    fontWeight: '800',
  },
  trackingDescription: {
    color: MUTED,
    fontSize: 10,
    marginTop: 4,
  },
  arrow: {
    color: BLUE,
    fontSize: 26,
    fontWeight: '700',
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F9F6EC',
    borderRadius: 14,
    padding: 13,
    marginTop: 13,
  },
  tipIcon: {
    fontSize: 19,
    marginRight: 10,
  },
  tipTextArea: {
    flex: 1,
  },
  tipTitle: {
    color: DARK,
    fontSize: 11,
    fontWeight: '800',
  },
  tipDescription: {
    color: MUTED,
    fontSize: 10,
    lineHeight: 16,
    marginTop: 4,
  },

  // GENERAL PAGE TEXT
  pageTitle: {
    color: DARK,
    fontSize: 24,
    fontWeight: '800',
    marginTop: 12,
  },
  pageDescription: {
    color: MUTED,
    fontSize: 12,
    marginTop: 5,
    marginBottom: 15,
  },
  emptyCard: {
    backgroundColor: PALE,
    borderWidth: 1,
    borderColor: LINE,
    borderRadius: 17,
    alignItems: 'center',
    padding: 25,
    marginTop: 17,
  },
  emptyEmoji: {
    fontSize: 37,
    marginBottom: 10,
  },
  emptyTitle: {
    color: DARK,
    fontSize: 15,
    fontWeight: '800',
  },
  emptyText: {
    color: MUTED,
    textAlign: 'center',
    paddingHorizontal: 10,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 7,
  },
  loader: {
    marginTop: 30,
  },

  // ORDERS
  orderCard: {
    backgroundColor: WHITE,
    borderWidth: 1,
    borderColor: LINE,
    borderRadius: 17,
    padding: 15,
    marginTop: 14,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 9,
  },
  orderCodeLabel: {
    color: MUTED,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1,
  },
  orderCode: {
    color: DARK,
    fontWeight: '800',
    fontSize: 14,
    marginTop: 4,
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
  },
  status: {
    fontSize: 9,
    fontWeight: '800',
  },
  orderDivider: {
    height: 1,
    backgroundColor: LINE,
    marginVertical: 13,
  },
  orderService: {
    color: BLUE,
    fontWeight: '800',
    fontSize: 14,
    marginBottom: 10,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  detailLabel: {
    color: MUTED,
    fontSize: 11,
  },
  detailValue: {
    color: DARK,
    fontSize: 11,
    fontWeight: '700',
  },
  priceDetail: {
    color: BLUE,
    fontSize: 12,
    fontWeight: '800',
  },

  // ORDER PROGRESS
  progressBox: {
    backgroundColor: PALE,
    borderRadius: 13,
    padding: 13,
    marginTop: 16,
  },
  historyTitle: {
    color: DARK,
    fontWeight: '800',
    fontSize: 12,
    marginBottom: 12,
  },
  progressItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    minHeight: 29,
  },
  progressLineArea: {
    width: 17,
    alignItems: 'center',
    marginRight: 8,
  },
  progressDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#C8D8CF',
    backgroundColor: WHITE,
    zIndex: 1,
  },
  progressDotActive: {
    backgroundColor: BLUE,
    borderColor: BLUE,
  },
  progressLine: {
    width: 2,
    height: 19,
    backgroundColor: '#DCE8E0',
  },
  progressLineActive: {
    backgroundColor: BLUE,
  },
  progressText: {
    color: MUTED,
    fontSize: 10,
    flex: 1,
    paddingTop: 0,
  },
  progressTextActive: {
    color: DARK,
    fontWeight: '800',
  },
  currentLabel: {
    color: BLUE,
    fontSize: 8,
    fontWeight: '800',
  },

  // STATUS HISTORY
  historyBox: {
    backgroundColor: '#F8FAF8',
    borderRadius: 12,
    padding: 13,
    marginTop: 12,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  historyBullet: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: BLUE,
    marginTop: 4,
    marginRight: 9,
  },
  historyContent: {
    flex: 1,
  },
  historyStatus: {
    color: DARK,
    fontSize: 10,
    fontWeight: '700',
  },
  historyRemarks: {
    color: MUTED,
    fontSize: 10,
    marginTop: 3,
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: '#F0C9C7',
    backgroundColor: RED_LIGHT,
    borderRadius: 10,
    padding: 11,
    alignItems: 'center',
    marginTop: 14,
  },
  cancelButtonText: {
    color: RED,
    fontWeight: '800',
    fontSize: 11,
  },

  // NOTIFICATIONS
  notificationCard: {
    flexDirection: 'row',
    padding: 14,
    backgroundColor: PALE,
    borderWidth: 1,
    borderColor: LINE,
    borderRadius: 15,
    marginTop: 12,
  },
  unreadNotification: {
    backgroundColor: '#F0F8F3',
    borderColor: '#CDE8D8',
  },
  notificationCardIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: MINT,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  notificationCardEmoji: {
    fontSize: 19,
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  notificationTitle: {
    color: DARK,
    fontSize: 12,
    fontWeight: '800',
    flex: 1,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: BLUE,
    marginLeft: 7,
  },
  notificationMessage: {
    color: MUTED,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 5,
  },
  notificationOrder: {
    color: BLUE,
    fontSize: 10,
    fontWeight: '700',
    marginTop: 6,
  },
  readStatus: {
    color: BLUE,
    fontSize: 9,
    fontWeight: '700',
    marginTop: 8,
  },

  // PROFILE
  profileCard: {
    backgroundColor: PALE,
    borderWidth: 1,
    borderColor: LINE,
    padding: 22,
    borderRadius: 18,
    alignItems: 'center',
    marginTop: 17,
  },
  profileAvatar: {
    width: 76,
    height: 76,
    borderRadius: 25,
    backgroundColor: MINT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileIcon: {
    fontSize: 38,
  },
  profileName: {
    color: DARK,
    fontSize: 18,
    fontWeight: '800',
    marginTop: 13,
  },
  profileDescription: {
    color: MUTED,
    fontSize: 11,
    marginTop: 5,
  },
  profileDivider: {
    height: 1,
    backgroundColor: LINE,
    width: '100%',
    marginVertical: 19,
  },
  profileInfoRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  profileInfoLabel: {
    color: MUTED,
    fontSize: 11,
  },
  profileInfoValue: {
    color: DARK,
    fontSize: 11,
    fontWeight: '800',
  },
  profileNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: MINT,
    borderRadius: 14,
    padding: 14,
    marginTop: 15,
  },
  profileNoteIcon: {
    fontSize: 21,
    marginRight: 10,
  },
  profileNoteText: {
    color: DARK,
    fontSize: 10,
    lineHeight: 16,
    flex: 1,
  },
  logoutButton: {
    backgroundColor: RED_LIGHT,
    borderWidth: 1,
    borderColor: '#F0D4D2',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  logoutText: {
    color: RED,
    fontWeight: '800',
    fontSize: 12,
  },

  // BOTTOM NAVIGATION
  bottomNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 5,
    borderTopWidth: 1,
    borderColor: LINE,
    backgroundColor: WHITE,
  },
  navButton: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingVertical: 4,
  },
  navIcon: {
    color: MUTED,
    fontSize: 23,
    height: 27,
  },
  navIconActive: {
    color: BLUE,
    fontWeight: '800',
  },
  navLabel: {
    color: MUTED,
    fontSize: 9,
    marginTop: 2,
  },
  navLabelActive: {
    color: BLUE,
    fontWeight: '800',
  },
  navActiveLine: {
    width: 17,
    height: 3,
    borderRadius: 3,
    backgroundColor: BLUE,
    marginTop: 4,
  },

  // MESSAGES AND BUTTONS
  messageBox: {
    marginHorizontal: 18,
    marginBottom: 8,
    padding: 11,
    borderRadius: 11,
    backgroundColor: '#FFF5E6',
    flexDirection: 'row',
    alignItems: 'center',
  },
  message: {
    color: '#94651D',
    fontSize: 11,
    flex: 1,
    lineHeight: 16,
  },
  dismiss: {
    color: '#94651D',
    fontSize: 20,
    marginLeft: 8,
  },
  errorBox: {
    backgroundColor: RED_LIGHT,
    padding: 10,
    borderRadius: 9,
    marginBottom: 8,
  },
  errorText: {
    color: RED,
    fontSize: 11,
    lineHeight: 16,
  },
  primaryButton: {
    backgroundColor: BLUE,
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    marginBottom: 12,
    minHeight: 48,
  },
  primaryButtonText: {
    color: WHITE,
    fontSize: 12,
    fontWeight: '800',
  },
  fieldLabel: {
    color: DARK,
    fontWeight: '800',
    fontSize: 10,
    letterSpacing: 0.5,
    marginBottom: 8,
    marginTop: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: LINE,
    borderRadius: 11,
    paddingHorizontal: 13,
    paddingVertical: 13,
    fontSize: 12,
    color: DARK,
    backgroundColor: WHITE,
    marginBottom: 10,
  },
  switchAuth: {
    textAlign: 'center',
    color: BLUE,
    fontSize: 11,
    fontWeight: '700',
    marginTop: 10,
  },

  // ORDER FORM MODAL
  formOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(18, 43, 34, 0.48)',
    justifyContent: 'flex-end',
    zIndex: 10,
  },
  overlayBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  formSheet: {
    maxHeight: '90%',
    backgroundColor: WHITE,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    paddingTop: 10,
    overflow: 'hidden',
  },
  sheetHandle: {
    width: 42,
    height: 4,
    borderRadius: 4,
    backgroundColor: '#D8E3DC',
    alignSelf: 'center',
    marginBottom: 8,
  },
  formContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 30,
  },
  formHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  formEyebrow: {
    color: BLUE,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.3,
  },
  formTitle: {
    color: DARK,
    fontSize: 21,
    fontWeight: '800',
    marginTop: 4,
  },
  formDescription: {
    color: MUTED,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 7,
    marginBottom: 13,
  },
  closeButtonCircle: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: PALE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButton: {
    color: MUTED,
    fontSize: 24,
    lineHeight: 27,
  },
  selectService: {
    borderWidth: 1,
    borderColor: LINE,
    borderRadius: 12,
    padding: 11,
    marginBottom: 9,
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectedService: {
    borderColor: BLUE,
    backgroundColor: '#F0F8F3',
  },
  selectServiceIcon: {
    width: 39,
    height: 39,
    borderRadius: 11,
    backgroundColor: MINT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectServiceEmoji: {
    fontSize: 20,
  },
  selectServiceDetails: {
    flex: 1,
    marginLeft: 10,
  },
  radioCircle: {
    width: 19,
    height: 19,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#C5D5CB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCircleSelected: {
    borderColor: BLUE,
  },
  radioInner: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: BLUE,
  },
  notesInput: {
    minHeight: 75,
    textAlignVertical: 'top',
  },
  estimateCard: {
    backgroundColor: MINT,
    borderRadius: 13,
    padding: 14,
    marginBottom: 12,
  },
  estimateLabel: {
    color: BLUE,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
  estimatePrice: {
    color: BLUE,
    fontSize: 22,
    fontWeight: '800',
    marginTop: 4,
  },
  estimateHint: {
    color: MUTED,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 4,
  },
  formHintBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: PALE,
    borderRadius: 11,
    padding: 11,
    marginTop: 3,
    marginBottom: 7,
  },
  formHintIcon: {
    fontSize: 15,
    marginRight: 8,
  },
  formHint: {
    color: MUTED,
    fontSize: 10,
    lineHeight: 16,
    flex: 1,
  },
});

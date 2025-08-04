import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { useTrips, useOrders } from '../hooks/useFirestore';
import { Trip, Order } from '../types';
import CreateTripModal from '../components/CreateTripModal';
import QRScannerModal from '../components/QRScannerModal';
import SignatureModal from '../components/SignatureModal';
import ImageViewerModal from '../components/ImageViewerModal';
import PastTripsModal from '../components/PastTripsModal';

// Import icons (you'll need to install react-native-vector-icons or use Expo icons)
import { Ionicons } from '@expo/vector-icons';

export default function DriverDashboardScreen() {
  const { userProfile, logout } = useAuth();
  const { trips, loading: tripsLoading, addTrip, updateTrip, completeTrip } = useTrips(userProfile?.id);
  const { orders, loading: ordersLoading, addOrder } = useOrders();
  
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const [showCreateTripModal, setShowCreateTripModal] = useState(false);
  const [isCreatingTrip, setIsCreatingTrip] = useState(false);
  const [showPastTrips, setShowPastTrips] = useState(false);
  const [showImageViewer, setShowImageViewer] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [selectedTripForAction, setSelectedTripForAction] = useState<Trip | null>(null);

  const handleCreateTripFromImages = async (imageUrls: {
    edasImageUrl: string;
    loadingNoteImageUrl: string;
    cartelloCounterImageUrl: string;
  }) => {
    if (!userProfile) {
      Alert.alert('Errore', 'Profilo utente non trovato.');
      return;
    }
    setIsCreatingTrip(true);
    try {
      // 1. Create a placeholder order
      const newOrderData: Omit<Order, 'id' | 'createdAt' | 'updatedAt'> = {
        orderNumber: `TEMP_${Date.now()}`,
        customerName: 'DA ESTRARRE',
        customerCode: 'TEMP',
        deliveryAddress: 'DA ESTRARRE',
        destinationCode: 'TEMP',
        product: 'DA ESTRARRE',
        quantity: 0,
        quantityUnit: 'LT',
        status: 'completato',
        notes: 'Ordine temporaneo - documenti in elaborazione',
        createdBy: userProfile.id,
      };
      const newOrder = await addOrder(newOrderData);

      // 2. Create the trip
      const newTripData: Omit<Trip, 'id' | 'createdAt' | 'updatedAt'> = {
        orderId: newOrder.id,
        driverId: userProfile.id,
        driverName: userProfile.name,
        status: 'elaborazione',
        edasImageUrl: imageUrls.edasImageUrl,
        loadingNoteImageUrl: imageUrls.loadingNoteImageUrl,
        cartelloCounterImageUrl: imageUrls.cartelloCounterImageUrl,
        assignedBy: userProfile.id,
      };
      const addedTrip = await addTrip(newTripData);

      // 3. Trigger background processing via API
      // Note: In production, you'll need to implement this API call
      console.log('Trip created:', addedTrip.id);

      setShowCreateTripModal(false);
    } catch (error) {
      console.error("Error creating trip from images:", error);
      Alert.alert('Errore', error instanceof Error ? error.message : "Si è verificato un errore sconosciuto");
    } finally {
      setIsCreatingTrip(false);
    }
  };

  // Filter trips by today and past
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const todayTrips = trips.filter(trip => {
    try {
      const tripDate = trip.createdAt instanceof Date ? trip.createdAt : new Date(trip.createdAt);
      tripDate.setHours(0, 0, 0, 0);
      return tripDate.getTime() === today.getTime();
    } catch {
      return false;
    }
  });

  const pastTrips = trips.filter(trip => {
    try {
      const tripDate = trip.createdAt instanceof Date ? trip.createdAt : new Date(trip.createdAt);
      tripDate.setHours(0, 0, 0, 0);
      return tripDate.getTime() < today.getTime() && trip.status === 'completato';
    } catch {
      return false;
    }
  });

  const assignedTrips = todayTrips.filter(trip => trip.status === 'assegnato' || trip.status === 'in_corso');
  const completedTrips = todayTrips.filter(trip => trip.status === 'completato');
  const processingTrips = todayTrips.filter(trip => trip.status === 'elaborazione');

  const handleViewImages = (trip: Trip) => {
    setSelectedTripForAction(trip);
    setShowImageViewer(true);
  };

  const handleCompleteTrip = (trip: Trip) => {
    setSelectedTripForAction(trip);
    setShowQRScanner(true);
  };

  const handleQRScanComplete = (_dasCode: string) => {
    setShowQRScanner(false);
    setShowSignatureModal(true);
  };

  const handleSignatureComplete = async (signatureUrl: string) => {
    if (!selectedTripForAction) return;

    try {
      if (selectedTripForAction.status === 'assegnato') {
        await updateTrip(selectedTripForAction.id, { status: 'in_corso' });
      }
      
      await completeTrip(selectedTripForAction.id, '', signatureUrl);
      setShowSignatureModal(false);
      setSelectedTripForAction(null);
    } catch (error) {
      console.error('Error completing trip:', error);
      Alert.alert('Errore', 'Errore durante il completamento del viaggio');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    // Refresh is handled automatically by Firestore listeners
    setTimeout(() => setRefreshing(false), 1000);
  };

  if (tripsLoading || ordersLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4F46E5" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerTitle}>Dashboard Autista</Text>
            <Text style={styles.headerSubtitle}>Ciao, {userProfile?.name}</Text>
          </View>
          <TouchableOpacity onPress={logout} style={styles.logoutButton}>
            <Ionicons name="log-out-outline" size={24} color="#6B7280" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView 
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Quick Actions */}
        <View style={styles.section}>
          <TouchableOpacity
            onPress={() => setShowCreateTripModal(true)}
            style={styles.primaryActionButton}
          >
            <Ionicons name="add" size={20} color="#FFFFFF" />
            <Text style={styles.primaryActionText}>Scansione Viaggio</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setShowPastTrips(true)}
            style={styles.secondaryActionButton}
          >
            <View style={styles.secondaryActionContent}>
              <View style={styles.secondaryActionLeft}>
                <Ionicons name="time-outline" size={16} color="#6B7280" />
                <Text style={styles.secondaryActionText}>Viaggi Passati ({pastTrips.length})</Text>
              </View>
              <Ionicons name="eye-outline" size={16} color="#6B7280" />
            </View>
          </TouchableOpacity>
        </View>

        {/* Processing Trips */}
        {processingTrips.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Viaggi in Elaborazione</Text>
              <View style={styles.processingIndicator}>
                <ActivityIndicator size="small" color="#3B82F6" />
                <Text style={styles.processingText}>Processamento in corso...</Text>
              </View>
            </View>
            
            {processingTrips.map((trip) => {
              const order = orders.find(order => order.id === trip.orderId);
              return (
                <TripCard
                  key={trip.id}
                  trip={trip}
                  order={order}
                  type="processing"
                  onViewImages={() => handleViewImages(trip)}
                />
              );
            })}
          </View>
        )}

        {/* Assigned Trips */}
        {assignedTrips.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Viaggi di Oggi</Text>
              <View style={styles.dateIndicator}>
                <Ionicons name="calendar-outline" size={16} color="#6B7280" />
                <Text style={styles.dateText}>{new Date().toLocaleDateString('it-IT')}</Text>
              </View>
            </View>
            
            {assignedTrips.map((trip) => {
              const order = orders.find(order => order.id === trip.orderId);
              return (
                <TripCard
                  key={trip.id}
                  trip={trip}
                  order={order}
                  type="assigned"
                  onCompleteTrip={() => handleCompleteTrip(trip)}
                />
              );
            })}
          </View>
        )}

        {/* Completed Trips */}
        {completedTrips.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Completati Oggi</Text>
            
            {completedTrips.map((trip) => {
              const order = orders.find(order => order.id === trip.orderId);
              return (
                <TripCard
                  key={trip.id}
                  trip={trip}
                  order={order}
                  type="completed"
                  onViewImages={() => handleViewImages(trip)}
                />
              );
            })}
          </View>
        )}

        {/* Empty State */}
        {trips.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="car-outline" size={48} color="#9CA3AF" />
            <Text style={styles.emptyStateTitle}>Nessun viaggio trovato</Text>
            <Text style={styles.emptyStateText}>
              Avvia un nuovo viaggio scattando le foto dei documenti.
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Modals */}
      {showQRScanner && selectedTripForAction && (
        <QRScannerModal
          trip={selectedTripForAction}
          onScanComplete={handleQRScanComplete}
          onClose={() => {
            setShowQRScanner(false);
            setSelectedTripForAction(null);
          }}
        />
      )}
      
      {showSignatureModal && selectedTripForAction && (
        <SignatureModal
          trip={selectedTripForAction}
          dasCode={''}
          onSignatureComplete={handleSignatureComplete}
          onClose={() => {
            setShowSignatureModal(false);
            setSelectedTripForAction(null);
          }}
        />
      )}

      {showCreateTripModal && (
        <CreateTripModal
          onConfirm={handleCreateTripFromImages}
          onClose={() => setShowCreateTripModal(false)}
          isCreating={isCreatingTrip}
        />
      )}

      {showPastTrips && (
        <PastTripsModal
          trips={pastTrips}
          orders={orders}
          isOpen={showPastTrips}
          onClose={() => setShowPastTrips(false)}
        />
      )}

      {showImageViewer && selectedTripForAction && (
        <ImageViewerModal
          trip={selectedTripForAction}
          isOpen={showImageViewer}
          onClose={() => {
            setShowImageViewer(false);
            setSelectedTripForAction(null);
          }}
        />
      )}
    </View>
  );
}

// Trip Card Component
interface TripCardProps {
  trip: Trip;
  order?: Order;
  type: 'processing' | 'assigned' | 'completed';
  onCompleteTrip?: () => void;
  onViewImages?: () => void;
}

function TripCard({ trip, order, type, onCompleteTrip, onViewImages }: TripCardProps) {
  const getCardStyle = () => {
    switch (type) {
      case 'processing':
        return [styles.tripCard, styles.processingCard];
      case 'assigned':
        return [styles.tripCard, styles.assignedCard];
      case 'completed':
        return [styles.tripCard, styles.completedCard];
      default:
        return styles.tripCard;
    }
  };

  const hasImages = trip.edasImageUrl || trip.edasProcessedImageUrl || 
                   trip.loadingNoteImageUrl || trip.loadingNoteProcessedImageUrl || 
                   trip.cartelloCounterImageUrl;

  return (
    <View style={getCardStyle()}>
      <View style={styles.tripCardHeader}>
        <View style={styles.tripCardTitle}>
          <View style={[styles.statusDot, type === 'processing' && styles.processingDot]} />
          <Text style={styles.orderNumber}>{order?.orderNumber}</Text>
          {type === 'completed' && (
            <View style={styles.completedBadge}>
              <Text style={styles.completedBadgeText}>Completato</Text>
            </View>
          )}
          {trip.status === 'in_corso' && (
            <View style={styles.inProgressBadge}>
              <Text style={styles.inProgressBadgeText}>In corso</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.tripCardContent}>
        <Text style={styles.customerName}>
          <Text style={styles.bold}>Cliente:</Text> {order?.customerName}
        </Text>
        <View style={styles.addressRow}>
          <Ionicons name="location-outline" size={16} color="#6B7280" />
          <Text style={styles.address}>{order?.deliveryAddress}</Text>
        </View>
        <Text style={styles.productInfo}>
          <Text style={styles.bold}>Prodotto:</Text> {order?.product} ({order?.quantity} {order?.quantityUnit})
        </Text>

        {trip.edasData?.documentInfo?.dasNumber && (
          <Text style={styles.dasNumber}>
            <Ionicons name="document-text-outline" size={16} color="#4F46E5" />
            DAS: {trip.edasData.documentInfo.dasNumber}
          </Text>
        )}

        {trip.completedAt && (
          <Text style={styles.completedTime}>
            Completato: {new Date(trip.completedAt).toLocaleTimeString('it-IT', { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </Text>
        )}
      </View>

      {type === 'processing' && (
        <View style={styles.processingInfo}>
          <View style={styles.processingRow}>
            <ActivityIndicator size="small" color="#3B82F6" />
            <Text style={styles.processingInfoText}>
              Documenti in elaborazione automatica...
            </Text>
          </View>
          <Text style={styles.processingNote}>
            Il viaggio sarà completato automaticamente al termine dell'elaborazione
          </Text>
        </View>
      )}

      {type === 'assigned' && onCompleteTrip && (
        <TouchableOpacity style={styles.completeButton} onPress={onCompleteTrip}>
          <Ionicons name="qr-code-outline" size={16} color="#FFFFFF" />
          <Text style={styles.completeButtonText}>Completa Viaggio</Text>
        </TouchableOpacity>
      )}

      {type === 'completed' && hasImages && onViewImages && (
        <View style={styles.imagesInfo}>
          <View style={styles.imagesHeader}>
            <View style={styles.imagesLeft}>
              <Ionicons name="camera-outline" size={16} color="#3B82F6" />
              <Text style={styles.imagesTitle}>Documenti fotografati</Text>
            </View>
            <TouchableOpacity onPress={onViewImages}>
              <Text style={styles.viewImagesButton}>Visualizza</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.imagesDetails}>
            {trip.edasImageUrl && '• e-DAS '}
            {trip.loadingNoteImageUrl && '• Nota di carico '}
            {trip.cartelloCounterImageUrl && '• Cartellino conta litro'}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  logoutButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  processingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  processingText: {
    fontSize: 14,
    color: '#3B82F6',
    marginLeft: 4,
  },
  dateIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 4,
  },
  primaryActionButton: {
    backgroundColor: '#4F46E5',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  primaryActionText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  secondaryActionButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  secondaryActionContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  secondaryActionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  secondaryActionText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
    marginLeft: 8,
  },
  tripCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  processingCard: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  assignedCard: {
    backgroundColor: '#FFFFFF',
  },
  completedCard: {
    backgroundColor: '#FFFFFF',
  },
  tripCardHeader: {
    marginBottom: 12,
  },
  tripCardTitle: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3B82F6',
    marginRight: 8,
  },
  processingDot: {
    backgroundColor: '#3B82F6',
  },
  orderNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  completedBadge: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  completedBadgeText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#065F46',
  },
  inProgressBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  inProgressBadgeText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#92400E',
  },
  tripCardContent: {
    marginBottom: 12,
  },
  customerName: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 4,
  },
  bold: {
    fontWeight: '600',
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  address: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 4,
    flex: 1,
  },
  productInfo: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 4,
  },
  dasNumber: {
    fontSize: 14,
    color: '#4F46E5',
    marginBottom: 4,
  },
  completedTime: {
    fontSize: 12,
    color: '#6B7280',
  },
  processingInfo: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  processingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  processingInfoText: {
    fontSize: 14,
    color: '#1E40AF',
    marginLeft: 8,
  },
  processingNote: {
    fontSize: 12,
    color: '#3B82F6',
  },
  completeButton: {
    backgroundColor: '#10B981',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  completeButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  imagesInfo: {
    backgroundColor: '#EFF6FF',
    padding: 10,
    borderRadius: 8,
  },
  imagesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  imagesLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  imagesTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1E40AF',
    marginLeft: 8,
  },
  viewImagesButton: {
    fontSize: 14,
    color: '#3B82F6',
    fontWeight: '500',
  },
  imagesDetails: {
    fontSize: 12,
    color: '#1D4ED8',
  },
  emptyState: {
    alignItems: 'center',
    padding: 48,
  },
  emptyStateTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
    marginTop: 8,
    marginBottom: 4,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
});
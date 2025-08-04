import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Trip, Order } from '../types';

interface PastTripsModalProps {
  trips: Trip[];
  orders: Order[];
  isOpen: boolean;
  onClose: () => void;
}

interface TripListItemProps {
  trip: Trip;
  order?: Order;
}

function TripListItem({ trip, order }: TripListItemProps) {
  const [expanded, setExpanded] = useState(false);

  const formatDate = (date: Date | string) => {
    const d = date instanceof Date ? date : new Date(date);
    return d.toLocaleDateString('it-IT', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatTime = (date: Date | string) => {
    const d = date instanceof Date ? date : new Date(date);
    return d.toLocaleTimeString('it-IT', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const hasImages = trip.edasImageUrl || trip.edasProcessedImageUrl || 
                   trip.loadingNoteImageUrl || trip.loadingNoteProcessedImageUrl || 
                   trip.cartelloCounterImageUrl;

  return (
    <View style={styles.tripItem}>
      <TouchableOpacity
        onPress={() => setExpanded(!expanded)}
        style={styles.tripHeader}
      >
        <View style={styles.tripHeaderLeft}>
          <View style={styles.completedIndicator}>
            <Ionicons name="checkmark-circle" size={20} color="#10B981" />
          </View>
          <View style={styles.tripHeaderInfo}>
            <Text style={styles.orderNumber}>{order?.orderNumber || 'N/A'}</Text>
            <Text style={styles.tripDate}>
              {formatDate(trip.createdAt)} - {formatTime(trip.completedAt || trip.createdAt)}
            </Text>
          </View>
        </View>
        
        <Ionicons 
          name={expanded ? "chevron-up" : "chevron-down"} 
          size={20} 
          color="#6B7280" 
        />
      </TouchableOpacity>

      {expanded && (
        <View style={styles.tripDetails}>
          {/* Customer Info */}
          <View style={styles.detailRow}>
            <Ionicons name="person-outline" size={16} color="#6B7280" />
            <Text style={styles.detailLabel}>Cliente:</Text>
            <Text style={styles.detailValue}>{order?.customerName || 'N/A'}</Text>
          </View>

          {/* Delivery Address */}
          <View style={styles.detailRow}>
            <Ionicons name="location-outline" size={16} color="#6B7280" />
            <Text style={styles.detailLabel}>Indirizzo:</Text>
            <Text style={styles.detailValue} numberOfLines={2}>
              {order?.deliveryAddress || 'N/A'}
            </Text>
          </View>

          {/* Product Info */}
          <View style={styles.detailRow}>
            <Ionicons name="cube-outline" size={16} color="#6B7280" />
            <Text style={styles.detailLabel}>Prodotto:</Text>
            <Text style={styles.detailValue}>
              {order?.product || 'N/A'} ({order?.quantity} {order?.quantityUnit})
            </Text>
          </View>

          {/* DAS Number */}
          {trip.edasData?.documentInfo?.dasNumber && (
            <View style={styles.detailRow}>
              <Ionicons name="document-text-outline" size={16} color="#4F46E5" />
              <Text style={styles.detailLabel}>DAS:</Text>
              <Text style={[styles.detailValue, styles.dasNumber]}>
                {trip.edasData.documentInfo.dasNumber}
              </Text>
            </View>
          )}

          {/* Images Info */}
          {hasImages && (
            <View style={styles.imagesSection}>
              <View style={styles.imagesSectionHeader}>
                <Ionicons name="camera-outline" size={16} color="#3B82F6" />
                <Text style={styles.imagesSectionTitle}>Documenti fotografati:</Text>
              </View>
              <View style={styles.imagesList}>
                {trip.edasImageUrl && (
                  <Text style={styles.imageItem}>• e-DAS</Text>
                )}
                {trip.loadingNoteImageUrl && (
                  <Text style={styles.imageItem}>• Nota di carico</Text>
                )}
                {trip.cartelloCounterImageUrl && (
                  <Text style={styles.imageItem}>• Cartellino conta litro</Text>
                )}
              </View>
            </View>
          )}

          {/* Completion Time */}
          {trip.completedAt && (
            <View style={styles.completionInfo}>
              <Ionicons name="time-outline" size={16} color="#10B981" />
              <Text style={styles.completionText}>
                Completato il {formatDate(trip.completedAt)} alle {formatTime(trip.completedAt)}
              </Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

export default function PastTripsModal({ trips, orders, isOpen, onClose }: PastTripsModalProps) {
  const [loading, setLoading] = useState(false);

  const renderTripItem = ({ item }: { item: Trip }) => {
    const order = orders.find(o => o.id === item.orderId);
    return <TripListItem trip={item} order={order} />;
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="time-outline" size={48} color="#9CA3AF" />
      <Text style={styles.emptyStateTitle}>Nessun viaggio passato</Text>
      <Text style={styles.emptyStateText}>
        I viaggi completati appariranno qui
      </Text>
    </View>
  );

  if (!isOpen) {
    return null;
  }

  return (
    <Modal visible={isOpen} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.title}>Viaggi Passati</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{trips.length}</Text>
            <Text style={styles.statLabel}>Viaggi Completati</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>
              {trips.filter(t => t.edasData?.documentInfo?.dasNumber).length}
            </Text>
            <Text style={styles.statLabel}>Con DAS</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>
              {trips.filter(t => t.edasImageUrl || t.loadingNoteImageUrl || t.cartelloCounterImageUrl).length}
            </Text>
            <Text style={styles.statLabel}>Con Foto</Text>
          </View>
        </View>

        {/* Trip List */}
        <View style={styles.listContainer}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#4F46E5" />
            </View>
          ) : (
            <FlatList
              data={trips}
              renderItem={renderTripItem}
              keyExtractor={(item) => item.id}
              ListEmptyComponent={renderEmptyState}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={trips.length === 0 ? styles.emptyListContent : undefined}
            />
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    paddingTop: 50,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  closeButton: {
    padding: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  placeholder: {
    width: 40,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4F46E5',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#E5E7EB',
    marginHorizontal: 16,
  },
  listContainer: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyListContent: {
    flex: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
  },
  tripItem: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  tripHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  tripHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  completedIndicator: {
    marginRight: 12,
  },
  tripHeaderInfo: {
    flex: 1,
  },
  orderNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  tripDate: {
    fontSize: 14,
    color: '#6B7280',
  },
  tripDetails: {
    padding: 16,
    paddingTop: 0,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginLeft: 8,
    marginRight: 8,
    minWidth: 70,
  },
  detailValue: {
    fontSize: 14,
    color: '#6B7280',
    flex: 1,
  },
  dasNumber: {
    color: '#4F46E5',
    fontWeight: '500',
  },
  imagesSection: {
    backgroundColor: '#EFF6FF',
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  imagesSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  imagesSectionTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1E40AF',
    marginLeft: 8,
  },
  imagesList: {
    marginLeft: 24,
  },
  imageItem: {
    fontSize: 14,
    color: '#1D4ED8',
    marginBottom: 2,
  },
  completionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    padding: 8,
    backgroundColor: '#ECFDF5',
    borderRadius: 6,
  },
  completionText: {
    fontSize: 14,
    color: '#065F46',
    marginLeft: 8,
  },
});
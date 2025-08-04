import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  Image,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Trip } from '../types';

const { width } = Dimensions.get('window');

interface ImageViewerModalProps {
  trip: Trip;
  isOpen: boolean;
  onClose: () => void;
}

interface ImageItem {
  url: string;
  title: string;
  type: 'original' | 'processed';
}

export default function ImageViewerModal({ trip, isOpen, onClose }: ImageViewerModalProps) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [imageLoading, setImageLoading] = useState<{ [key: number]: boolean }>({});

  // Collect all available images
  const images: ImageItem[] = [];
  
  if (trip.edasImageUrl) {
    images.push({
      url: trip.edasImageUrl,
      title: 'e-DAS (Originale)',
      type: 'original'
    });
  }
  
  if (trip.edasProcessedImageUrl) {
    images.push({
      url: trip.edasProcessedImageUrl,
      title: 'e-DAS (Elaborato)',
      type: 'processed'
    });
  }
  
  if (trip.loadingNoteImageUrl) {
    images.push({
      url: trip.loadingNoteImageUrl,
      title: 'Nota di Carico (Originale)',
      type: 'original'
    });
  }
  
  if (trip.loadingNoteProcessedImageUrl) {
    images.push({
      url: trip.loadingNoteProcessedImageUrl,
      title: 'Nota di Carico (Elaborata)',
      type: 'processed'
    });
  }
  
  if (trip.cartelloCounterImageUrl) {
    images.push({
      url: trip.cartelloCounterImageUrl,
      title: 'Cartellino Conta Litro',
      type: 'original'
    });
  }

  const handleImageLoad = (index: number) => {
    setImageLoading(prev => ({ ...prev, [index]: false }));
  };

  const handleImageError = (index: number) => {
    setImageLoading(prev => ({ ...prev, [index]: false }));
  };

  const handleImageLoadStart = (index: number) => {
    setImageLoading(prev => ({ ...prev, [index]: true }));
  };

  if (!isOpen || images.length === 0) {
    return null;
  }

  const currentImage = images[selectedImageIndex];

  return (
    <Modal visible={isOpen} animationType="slide" presentationStyle="fullScreen">
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerTitle}>
            <Text style={styles.title}>{currentImage.title}</Text>
            <Text style={styles.subtitle}>
              {selectedImageIndex + 1} di {images.length}
            </Text>
          </View>
          <View style={styles.placeholder} />
        </View>

        {/* Main Image */}
        <View style={styles.imageContainer}>
          <View style={styles.imageWrapper}>
            {imageLoading[selectedImageIndex] && (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator size="large" color="#FFFFFF" />
              </View>
            )}
            <Image
              source={{ uri: currentImage.url }}
              style={styles.mainImage}
              resizeMode="contain"
              onLoadStart={() => handleImageLoadStart(selectedImageIndex)}
              onLoad={() => handleImageLoad(selectedImageIndex)}
              onError={() => handleImageError(selectedImageIndex)}
            />
          </View>
        </View>

        {/* Image Thumbnails */}
        {images.length > 1 && (
          <View style={styles.thumbnailContainer}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.thumbnailScrollContent}
            >
              {images.map((image, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => setSelectedImageIndex(index)}
                  style={[
                    styles.thumbnail,
                    selectedImageIndex === index && styles.thumbnailSelected
                  ]}
                >
                  <Image
                    source={{ uri: image.url }}
                    style={styles.thumbnailImage}
                    resizeMode="cover"
                  />
                  <View style={[
                    styles.thumbnailOverlay,
                    selectedImageIndex === index && styles.thumbnailOverlaySelected
                  ]}>
                    {image.type === 'processed' && (
                      <View style={styles.processedBadge}>
                        <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Image Info */}
        <View style={styles.infoContainer}>
          <View style={styles.infoRow}>
            <Ionicons 
              name={currentImage.type === 'processed' ? "checkmark-circle" : "camera"} 
              size={16} 
              color={currentImage.type === 'processed' ? "#10B981" : "#6B7280"} 
            />
            <Text style={styles.infoText}>
              {currentImage.type === 'processed' ? 'Immagine elaborata automaticamente' : 'Immagine originale'}
            </Text>
          </View>
          
          {trip.edasData?.documentInfo?.dasNumber && selectedImageIndex < 2 && (
            <View style={styles.infoRow}>
              <Ionicons name="document-text" size={16} color="#4F46E5" />
              <Text style={styles.infoText}>
                DAS: {trip.edasData.documentInfo.dasNumber}
              </Text>
            </View>
          )}
        </View>

        {/* Navigation Controls */}
        {images.length > 1 && (
          <>
            {selectedImageIndex > 0 && (
              <TouchableOpacity
                onPress={() => setSelectedImageIndex(selectedImageIndex - 1)}
                style={[styles.navButton, styles.prevButton]}
              >
                <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            )}
            
            {selectedImageIndex < images.length - 1 && (
              <TouchableOpacity
                onPress={() => setSelectedImageIndex(selectedImageIndex + 1)}
                style={[styles.navButton, styles.nextButton]}
              >
                <Ionicons name="chevron-forward" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            )}
          </>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    paddingTop: 50,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  closeButton: {
    padding: 8,
  },
  headerTitle: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#D1D5DB',
    textAlign: 'center',
    marginTop: 2,
  },
  placeholder: {
    width: 40,
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageWrapper: {
    width: width,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  mainImage: {
    width: '90%',
    height: '90%',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    zIndex: 1,
  },
  thumbnailContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingVertical: 16,
  },
  thumbnailScrollContent: {
    paddingHorizontal: 16,
    gap: 12,
  },
  thumbnail: {
    width: 60,
    height: 60,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  thumbnailSelected: {
    borderWidth: 2,
    borderColor: '#4F46E5',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  thumbnailOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    padding: 4,
  },
  thumbnailOverlaySelected: {
    backgroundColor: 'rgba(79, 70, 229, 0.3)',
  },
  processedBadge: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    padding: 16,
    gap: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoText: {
    fontSize: 14,
    color: '#D1D5DB',
    marginLeft: 8,
  },
  navButton: {
    position: 'absolute',
    top: '50%',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -22,
  },
  prevButton: {
    left: 16,
  },
  nextButton: {
    right: 16,
  },
});
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Alert,
  ScrollView,
  ActivityIndicator,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import DocumentScanner, { ResponseType, ScanDocumentResponseStatus } from 'react-native-document-scanner-plugin';
import * as ImagePicker from 'expo-image-picker';
import { Camera } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { uploadImageToCloud, generateFilename } from '../utils/imageUtils';
import { useAuth } from '../contexts/AuthContext';

interface CreateTripModalProps {
  onConfirm: (imageUrls: {
    edasImageUrl: string;
    loadingNoteImageUrl: string;
    cartelloCounterImageUrl: string;
  }) => void;
  onClose: () => void;
  isCreating: boolean;
}

interface ImageUploadState {
  isUploading: boolean;
  isComplete: boolean;
  originalUrl?: string;
  cloudUrl?: string;
}

type DocumentType = 'edas' | 'loadingNote' | 'cartelloCounter';

export default function CreateTripModal({ onConfirm, onClose, isCreating }: CreateTripModalProps) {
  const { userProfile } = useAuth();
  const [error, setError] = useState<string | null>(null);
  
  // Image upload states
  const [edasImageState, setEdasImageState] = useState<ImageUploadState>({
    isUploading: false,
    isComplete: false,
  });
  const [loadingNoteImageState, setLoadingNoteImageState] = useState<ImageUploadState>({
    isUploading: false,
    isComplete: false,
  });
  const [cartelloCounterImageState, setCartelloCounterImageState] = useState<ImageUploadState>({
    isUploading: false,
    isComplete: false,
  });

  // Removed camera states - using document scanner instead

  const getImageState = (docType: DocumentType) => {
    switch (docType) {
      case 'edas': return edasImageState;
      case 'loadingNote': return loadingNoteImageState;
      case 'cartelloCounter': return cartelloCounterImageState;
    }
  };

  const setImageState = (docType: DocumentType, state: ImageUploadState) => {
    switch (docType) {
      case 'edas': setEdasImageState(state); break;
      case 'loadingNote': setLoadingNoteImageState(state); break;
      case 'cartelloCounter': setCartelloCounterImageState(state); break;
    }
  };

  const getDocumentTitle = (docType: DocumentType) => {
    switch (docType) {
      case 'edas': return 'e-DAS';
      case 'loadingNote': return 'Nota di Carico';
      case 'cartelloCounter': return 'Cartellino Conta Litro';
    }
  };

  const handleDocumentScan = async (docType: DocumentType) => {
    try {
      // Request camera permissions for Android if needed
      // Note: Only request if another camera plugin added CAMERA permission to manifest
      if (Platform.OS === 'android') {
        try {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.CAMERA
          );
          if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
            Alert.alert('Permesso richiesto', 'È necessario il permesso per accedere alla fotocamera');
            return;
          }
        } catch (permissionError) {
          // If permission request fails, continue anyway as the plugin may not need explicit permissions
          console.log('Camera permission not required or already granted');
        }
      }

      // Try document scanner first (works only in Development Build)
      try {
        const { scannedImages, status } = await DocumentScanner.scanDocument({
          maxNumDocuments: 1,
          croppedImageQuality: 100,
          responseType: ResponseType.ImageFilePath,
        });

        if (status === ScanDocumentResponseStatus.Success && scannedImages && scannedImages.length > 0) {
          await handleImageUpload(scannedImages[0], docType);
          return;
        } else if (status === ScanDocumentResponseStatus.Cancel) {
          console.log('Document scan cancelled by user');
          return;
        }
      } catch (scannerError) {
        console.log('Document scanner not available (probably running in Expo Go), using camera fallback');
        
        // Fallback to expo-camera for Expo Go
        const { status } = await Camera.requestCameraPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permesso richiesto', 'È necessario il permesso per accedere alla fotocamera');
          return;
        }

        const result = await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.8,
        });

        if (result && !result.canceled && result.assets[0]) {
          await handleImageUpload(result.assets[0].uri, docType);
          return;
        }
      }
    } catch (error) {
      console.error('Error in document scan process:', error);
      const errorMessage = error instanceof Error ? error.message : 'Errore durante la scansione del documento';
      Alert.alert('Errore Scanner', `${errorMessage}\n\nSuggerimento: Per la scansione documenti avanzata, usa un Development Build personalizzato invece di Expo Go.`);
    }
  };

  const handleImageFromGallery = async (docType: DocumentType) => {
    try {
      // Use image picker
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permesso richiesto', 'È necessario il permesso per accedere alla galleria');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (result && !result.canceled && result.assets[0]) {
        await handleImageUpload(result.assets[0].uri, docType);
      }
    } catch (error) {
      console.error('Error selecting image:', error);
      Alert.alert('Errore', 'Errore durante la selezione dell\'immagine');
    }
  };

  // Removed takePicture function - using document scanner instead

  const handleImageUpload = async (imageUri: string, docType: DocumentType) => {
    if (!userProfile) return;

    setImageState(docType, { isUploading: true, isComplete: false });
    setError(null);

    try {
      const filename = generateFilename(docType, userProfile.id);
      const result = await uploadImageToCloud(imageUri, filename);
      
      setImageState(docType, {
        isUploading: false,
        isComplete: true,
        originalUrl: result.originalUrl,
        cloudUrl: result.cloudUrl,
      });
    } catch (error) {
      console.error('Error uploading image:', error);
      setImageState(docType, { isUploading: false, isComplete: false });
      setError('Errore durante il caricamento dell\'immagine');
    }
  };

  const handleConfirm = () => {
    if (!edasImageState.cloudUrl || !loadingNoteImageState.cloudUrl || !cartelloCounterImageState.cloudUrl) {
      Alert.alert('Attenzione', 'Devi caricare tutte e tre le immagini prima di procedere');
      return;
    }

    onConfirm({
      edasImageUrl: edasImageState.cloudUrl,
      loadingNoteImageUrl: loadingNoteImageState.cloudUrl,
      cartelloCounterImageUrl: cartelloCounterImageState.cloudUrl,
    });
  };

  const canConfirm = edasImageState.isComplete && loadingNoteImageState.isComplete && cartelloCounterImageState.isComplete;

  return (
    <Modal visible={true} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.title}>Nuovo Viaggio</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.subtitle}>
            Fotografa o carica le immagini dei documenti per creare un nuovo viaggio
          </Text>
          
          {/* Info about Expo Go limitations */}
          <View style={styles.infoContainer}>
            <Ionicons name="information-circle" size={16} color="#6B7280" />
            <Text style={styles.infoText}>
              Su Expo Go: fotocamera standard. Per scansione documenti avanzata, usa Development Build.
            </Text>
          </View>

          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* e-DAS Upload */}
          <DocumentUploadSection
            title="e-DAS"
            description="Documento di accompagnamento (obbligatorio)"
            state={edasImageState}
            onScanPress={() => handleDocumentScan('edas')}
            onGalleryPress={() => handleImageFromGallery('edas')}
          />

          {/* Loading Note Upload */}
          <DocumentUploadSection
            title="Nota di Carico"
            description="Documento di carico (obbligatorio)"
            state={loadingNoteImageState}
            onScanPress={() => handleDocumentScan('loadingNote')}
            onGalleryPress={() => handleImageFromGallery('loadingNote')}
          />

          {/* Cartello Counter Upload */}
          <DocumentUploadSection
            title="Cartellino Conta Litro"
            description="Documento contatore (obbligatorio)"
            state={cartelloCounterImageState}
            onScanPress={() => handleDocumentScan('cartelloCounter')}
            onGalleryPress={() => handleImageFromGallery('cartelloCounter')}
          />
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            onPress={handleConfirm}
            style={[styles.confirmButton, (!canConfirm || isCreating) && styles.confirmButtonDisabled]}
            disabled={!canConfirm || isCreating}
          >
            {isCreating ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.confirmButtonText}>Crea Viaggio</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

interface DocumentUploadSectionProps {
  title: string;
  description: string;
  state: ImageUploadState;
  onScanPress: () => void;
  onGalleryPress: () => void;
}

function DocumentUploadSection({ title, description, state, onScanPress, onGalleryPress }: DocumentUploadSectionProps) {
  return (
    <View style={styles.uploadSection}>
      <View style={styles.uploadHeader}>
        <Text style={styles.uploadTitle}>{title}</Text>
        <Text style={styles.uploadDescription}>{description}</Text>
      </View>

      {state.isComplete ? (
        <View style={styles.uploadComplete}>
          <Ionicons name="checkmark-circle" size={24} color="#10B981" />
          <Text style={styles.uploadCompleteText}>Documento caricato</Text>
        </View>
      ) : state.isUploading ? (
        <View style={styles.uploadLoading}>
          <ActivityIndicator color="#4F46E5" size="small" />
          <Text style={styles.uploadLoadingText}>Caricamento in corso...</Text>
        </View>
      ) : (
        <View style={styles.uploadActions}>
          <TouchableOpacity onPress={onScanPress} style={styles.uploadButton}>
            <Ionicons name="scan" size={20} color="#4F46E5" />
            <Text style={styles.uploadButtonText}>Scansiona</Text>
          </TouchableOpacity>
          
          <TouchableOpacity onPress={onGalleryPress} style={styles.uploadButton}>
            <Ionicons name="image" size={20} color="#4F46E5" />
            <Text style={styles.uploadButtonText}>Galleria</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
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
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    paddingTop: 50,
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
  content: {
    flex: 1,
    padding: 16,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  infoText: {
    color: '#6B7280',
    fontSize: 13,
    marginLeft: 8,
    flex: 1,
    lineHeight: 18,
  },
  errorContainer: {
    backgroundColor: '#FEF2F2',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 14,
  },
  uploadSection: {
    marginBottom: 24,
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  uploadHeader: {
    marginBottom: 16,
  },
  uploadTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  uploadDescription: {
    fontSize: 14,
    color: '#6B7280',
  },
  uploadComplete: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#ECFDF5',
    borderRadius: 8,
  },
  uploadCompleteText: {
    fontSize: 14,
    color: '#065F46',
    fontWeight: '500',
    marginLeft: 8,
  },
  uploadLoading: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
  },
  uploadLoadingText: {
    fontSize: 14,
    color: '#1D4ED8',
    marginLeft: 8,
  },
  uploadActions: {
    flexDirection: 'row',
    gap: 12,
  },
  uploadButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  uploadButtonText: {
    fontSize: 14,
    color: '#4F46E5',
    fontWeight: '500',
    marginLeft: 8,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  confirmButton: {
    backgroundColor: '#4F46E5',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  confirmButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
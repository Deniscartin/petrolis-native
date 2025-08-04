import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Alert,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import SignatureScreen from 'react-native-signature-canvas';
import { Ionicons } from '@expo/vector-icons';
import { Trip } from '../types';
import { uploadImageToCloud, generateFilename } from '../utils/imageUtils';
import { useAuth } from '../contexts/AuthContext';

const { width, height } = Dimensions.get('window');

interface SignatureModalProps {
  trip: Trip;
  dasCode: string;
  onSignatureComplete: (signatureData: string) => void;
  onClose: () => void;
}

export default function SignatureModal({ trip: _trip, dasCode: _dasCode, onSignatureComplete, onClose }: SignatureModalProps) {
  const { userProfile } = useAuth();
  const [processing, setProcessing] = useState(false);
  const [signature, setSignature] = useState<string | null>(null);
  const signatureRef = useRef<any>(null);

  const handleSignature = (signature: string) => {
    setSignature(signature);
  };

  const handleEmpty = () => {
    console.log('Empty');
  };

  const handleClear = () => {
    signatureRef.current?.clearSignature();
    setSignature(null);
  };

  const handleConfirm = async () => {
    if (!signature) {
      Alert.alert('Attenzione', 'Devi prima firmare prima di confermare');
      return;
    }

    if (!userProfile) {
      Alert.alert('Errore', 'Profilo utente non trovato');
      return;
    }

    setProcessing(true);
    
    try {
      // Convert base64 signature to blob and upload
      const filename = generateFilename('signature', userProfile.id);
      
      // Create a temporary URI for the signature
      const signatureUri = `data:image/png;base64,${signature}`;
      
      // Upload signature to cloud storage
      const uploadResult = await uploadImageToCloud(signatureUri, filename);
      
      // Return the cloud URL
      onSignatureComplete(uploadResult.cloudUrl);
    } catch (error) {
      console.error('Error uploading signature:', error);
      Alert.alert('Errore', 'Errore durante il salvataggio della firma');
      setProcessing(false);
    }
  };

  const webStyle = `
    .m-signature-pad {
      box-shadow: none;
      border: none;
      background-color: #FFFFFF;
    }
    .m-signature-pad--body {
      border: none;
    }
    .m-signature-pad--footer {
      display: none;
    }
    body,html {
      width: 100%;
      height: 100%;
      margin: 0;
      padding: 0;
    }
  `;

  return (
    <Modal visible={true} animationType="slide" presentationStyle="fullScreen">
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.title}>Firma di Consegna</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Instructions */}
        <View style={styles.instructionsContainer}>
          <Ionicons name="create-outline" size={24} color="#4F46E5" />
          <Text style={styles.instructions}>
            Disegna la tua firma nell'area sottostante per confermare la consegna
          </Text>
        </View>

        {/* Signature Canvas */}
        <View style={styles.signatureContainer}>
          <View style={styles.signatureWrapper}>
            <SignatureScreen
              ref={signatureRef}
              onOK={handleSignature}
              onEmpty={handleEmpty}
              onClear={handleEmpty}
              autoClear={false}
              descriptionText=""
              clearText=""
              confirmText=""
              webStyle={webStyle}
              style={styles.signature}
            />
          </View>
          
          {/* Signature border */}
          <View style={styles.signatureBorder} />
          
          {/* Signature line */}
          <View style={styles.signatureLine}>
            <Text style={styles.signatureLineText}>Firma del destinatario</Text>
          </View>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity onPress={handleClear} style={styles.clearButton}>
            <Ionicons name="refresh" size={20} color="#6B7280" />
            <Text style={styles.clearButtonText}>Cancella</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleConfirm}
            style={[styles.confirmButton, (!signature || processing) && styles.confirmButtonDisabled]}
            disabled={!signature || processing}
          >
            {processing ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <>
                <Ionicons name="checkmark" size={20} color="#FFFFFF" />
                <Text style={styles.confirmButtonText}>Conferma Firma</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Footer Info */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            La firma verrà salvata come conferma della consegna del prodotto
          </Text>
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
  instructionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  instructions: {
    fontSize: 16,
    color: '#4F46E5',
    marginLeft: 12,
    flex: 1,
    lineHeight: 22,
  },
  signatureContainer: {
    flex: 1,
    margin: 16,
    position: 'relative',
  },
  signatureWrapper: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
  },
  signature: {
    flex: 1,
  },
  signatureBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    borderStyle: 'dashed',
    pointerEvents: 'none',
  },
  signatureLine: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#9CA3AF',
    paddingBottom: 8,
  },
  signatureLineText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  controls: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  clearButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  clearButtonText: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '500',
    marginLeft: 8,
  },
  confirmButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: '#4F46E5',
    borderRadius: 12,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  confirmButtonDisabled: {
    backgroundColor: '#9CA3AF',
    shadowOpacity: 0,
    elevation: 0,
  },
  confirmButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
    marginLeft: 8,
  },
  footer: {
    padding: 16,
    backgroundColor: '#F8FAFC',
  },
  footerText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
  },
});
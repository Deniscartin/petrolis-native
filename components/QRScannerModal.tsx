import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Alert,
  TextInput,
} from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { Trip } from '../types';

interface QRScannerModalProps {
  trip: Trip | null;
  onScanComplete: (dasCode: string) => void;
  onClose: () => void;
}

export default function QRScannerModal({ trip: _trip, onScanComplete, onClose }: QRScannerModalProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [manualInput, setManualInput] = useState(false);
  const [dasCode, setDasCode] = useState('');
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    if (!permission) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  const handleBarcodeScanned = ({ type, data }: { type: string; data: string }) => {
    setScanned(true);
    setScanning(false);
    
    Alert.alert(
      'QR Code Scansionato',
      `Codice trovato: ${data}`,
      [
        {
          text: 'Scansiona Altro',
          onPress: () => setScanned(false),
          style: 'cancel',
        },
        {
          text: 'Conferma',
          onPress: () => onScanComplete(data),
        },
      ]
    );
  };

  const handleManualSubmit = () => {
    if (!dasCode.trim()) {
      Alert.alert('Attenzione', 'Inserisci un codice DAS valido');
      return;
    }
    
    onScanComplete(dasCode.trim());
  };

  const startScanning = () => {
    setScanning(true);
    setScanned(false);
  };

  if (permission === null) {
    return (
      <Modal visible={true} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.container}>
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#374151" />
            </TouchableOpacity>
            <Text style={styles.title}>Scanner QR</Text>
            <View style={styles.placeholder} />
          </View>
          
          <View style={styles.centerContent}>
            <Text style={styles.permissionText}>Richiesta permessi fotocamera...</Text>
          </View>
        </View>
      </Modal>
    );
  }

  if (!permission?.granted) {
    return (
      <Modal visible={true} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.container}>
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#374151" />
            </TouchableOpacity>
            <Text style={styles.title}>Scanner QR</Text>
            <View style={styles.placeholder} />
          </View>
          
          <View style={styles.centerContent}>
            <Ionicons name="camera-off" size={64} color="#9CA3AF" style={styles.errorIcon} />
            <Text style={styles.errorTitle}>Permesso Fotocamera Richiesto</Text>
            <Text style={styles.errorText}>
              È necessario concedere il permesso di accesso alla fotocamera per scansionare i codici QR.
            </Text>
            
            <TouchableOpacity
              onPress={() => setManualInput(true)}
              style={styles.manualInputButton}
            >
              <Ionicons name="keypad" size={20} color="#4F46E5" />
              <Text style={styles.manualInputButtonText}>Inserimento Manuale</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  }

  return (
    <Modal visible={true} animationType="slide" presentationStyle="fullScreen">
      <View style={styles.container}>
        {!manualInput ? (
          <>
            {/* Scanner Header */}
            <View style={styles.scannerHeader}>
              <TouchableOpacity onPress={onClose} style={styles.scannerCloseButton}>
                <Ionicons name="close" size={24} color="#FFFFFF" />
              </TouchableOpacity>
              <Text style={styles.scannerTitle}>Scansiona Codice DAS</Text>
              <TouchableOpacity 
                onPress={() => setManualInput(true)} 
                style={styles.manualButton}
              >
                <Ionicons name="keypad" size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            {/* Scanner */}
            <View style={styles.scannerContainer}>
              <CameraView
                onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
                barcodeScannerSettings={{
                  barcodeTypes: ["qr", "pdf417"],
                }}
                style={styles.scanner}
              />
              
              {/* Scanner Overlay */}
              <View style={styles.scannerOverlay}>
                <View style={styles.scannerFrame}>
                  <View style={[styles.corner, styles.topLeft]} />
                  <View style={[styles.corner, styles.topRight]} />
                  <View style={[styles.corner, styles.bottomLeft]} />
                  <View style={[styles.corner, styles.bottomRight]} />
                </View>
                
                <Text style={styles.scannerInstructions}>
                  Posiziona il codice QR all'interno del riquadro
                </Text>
              </View>
            </View>

            {/* Scanner Controls */}
            <View style={styles.scannerControls}>
              {scanned && (
                <TouchableOpacity onPress={() => setScanned(false)} style={styles.rescanButton}>
                  <Text style={styles.rescanButtonText}>Scansiona di Nuovo</Text>
                </TouchableOpacity>
              )}
            </View>
          </>
        ) : (
          <>
            {/* Manual Input Header */}
            <View style={styles.header}>
              <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <Ionicons name="close" size={24} color="#374151" />
              </TouchableOpacity>
              <Text style={styles.title}>Inserimento Manuale</Text>
              <TouchableOpacity 
                onPress={() => setManualInput(false)} 
                style={styles.scanButton}
              >
                <Ionicons name="qr-code" size={20} color="#4F46E5" />
              </TouchableOpacity>
            </View>

            {/* Manual Input Content */}
            <View style={styles.manualContent}>
              <View style={styles.manualInputContainer}>
                <Ionicons name="qr-code-outline" size={48} color="#6B7280" style={styles.manualIcon} />
                <Text style={styles.manualTitle}>Inserisci Codice DAS</Text>
                <Text style={styles.manualDescription}>
                  Digita manualmente il codice DAS se non riesci a scansionare il QR code
                </Text>
                
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Codice DAS</Text>
                  <TextInput
                    style={styles.input}
                    value={dasCode}
                    onChangeText={setDasCode}
                    placeholder="Inserisci il codice DAS"
                    placeholderTextColor="#9CA3AF"
                    autoCapitalize="characters"
                    autoCorrect={false}
                  />
                </View>

                <TouchableOpacity
                  onPress={handleManualSubmit}
                  style={[styles.submitButton, !dasCode.trim() && styles.submitButtonDisabled]}
                  disabled={!dasCode.trim()}
                >
                  <Text style={styles.submitButtonText}>Conferma Codice</Text>
                </TouchableOpacity>
              </View>
            </View>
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
    backgroundColor: '#FFFFFF',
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
  scanButton: {
    padding: 8,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#FFFFFF',
  },
  permissionText: {
    fontSize: 16,
    color: '#6B7280',
  },
  errorIcon: {
    marginBottom: 16,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  manualInputButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
  },
  manualInputButtonText: {
    color: '#4F46E5',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
  // Scanner styles
  scannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    paddingTop: 50,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  scannerCloseButton: {
    padding: 8,
  },
  scannerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  manualButton: {
    padding: 8,
  },
  scannerContainer: {
    flex: 1,
    position: 'relative',
  },
  scanner: {
    flex: 1,
  },
  scannerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scannerFrame: {
    width: 250,
    height: 250,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderColor: '#FFFFFF',
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
  },
  scannerInstructions: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 32,
    paddingHorizontal: 32,
  },
  scannerControls: {
    padding: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    alignItems: 'center',
  },
  rescanButton: {
    backgroundColor: '#4F46E5',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  rescanButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
  // Manual input styles
  manualContent: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  manualInputContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  manualIcon: {
    marginBottom: 16,
  },
  manualTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
    textAlign: 'center',
  },
  manualDescription: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  inputContainer: {
    width: '100%',
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
    color: '#111827',
  },
  submitButton: {
    backgroundColor: '#4F46E5',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
    width: '100%',
  },
  submitButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
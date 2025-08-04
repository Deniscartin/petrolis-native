# Petrolis Driver App

App mobile per autisti Petrolis per la gestione e scansione dei viaggi.

## Caratteristiche

- 🚛 Dashboard autista completa
- 📄 **Scanner documenti intelligente** con rilevamento automatico bordi
- 📱 Scanner QR Code nativo per codici DAS
- ✍️ Firma digitale touch per consegne
- 🔥 Integrazione Firebase completa
- 📸 Visualizzatore immagini con zoom e navigazione
- 📊 Storico viaggi passati con dettagli
- 🎯 Cropping automatico e ottimizzazione immagini

## Setup

### 1. Installazione dipendenze

```bash
npm install
```

### 2. Configurazione Firebase

1. Copia `.env.example` in `.env`
2. Inserisci le tue credenziali Firebase
3. Assicurati che il progetto Firebase abbia:
   - Authentication abilitata
   - Firestore Database configurato
   - Storage configurato per le immagini

### 3. Avvio dell'app

#### Sviluppo
```bash
npm start
```

#### iOS
```bash
npm run ios
```

#### Android
```bash
npm run android
```

## Struttura del Progetto

```
├── App.tsx                 # App principale con autenticazione
├── types/                  # Definizioni TypeScript
├── screens/               # Schermate principali
│   ├── LoginScreen.tsx
│   └── DriverDashboardScreen.tsx
├── components/            # Componenti riutilizzabili
│   ├── CreateTripModal.tsx
│   ├── QRScannerModal.tsx
│   ├── SignatureModal.tsx
│   ├── ImageViewerModal.tsx
│   └── PastTripsModal.tsx
├── contexts/              # Context providers
│   └── AuthContext.tsx
├── hooks/                 # Custom hooks
│   └── useFirestore.ts
├── lib/                   # Configurazioni
│   └── firebase.ts
└── utils/                 # Utilities
    ├── imageUtils.ts
    └── apiUtils.ts
```

## Funzionalità Principali

### Dashboard Autista
- Visualizzazione viaggi del giorno
- Viaggi in elaborazione automatica
- Viaggi completati con documenti
- Quick actions per nuovi viaggi

### Scansione Documenti Intelligente
- **Scanner documenti specializzato** con rilevamento automatico bordi
- Cropping intelligente e ottimizzazione qualità
- Scansione e-DAS con riconoscimento forma rettangolare  
- Scansione Nota di Carico con correzione prospettiva
- Scansione Cartellino Conta Litro ad alta risoluzione
- Fallback galleria per selezione immagini esistenti
- Upload automatico ottimizzato su Firebase Storage

### Completamento Viaggi
- Scanner QR Code per codici DAS
- Inserimento manuale codici
- Firma digitale su canvas
- Salvataggio automatico su Firebase

### Visualizzazione Documenti
- Galleria immagini dei documenti
- Zoom e navigazione tra immagini
- Distinzione tra originali ed elaborati
- Informazioni estratte dai documenti

## Permessi Richiesti

### iOS
- `NSCameraUsageDescription`: Accesso fotocamera per scansione documenti e QR codes
- `NSPhotoLibraryUsageDescription`: Accesso galleria per selezione immagini

### Android
- `android.permission.CAMERA`: Accesso fotocamera per document scanner
- `android.permission.READ_EXTERNAL_STORAGE`: Lettura galleria
- `android.permission.WRITE_EXTERNAL_STORAGE`: Scrittura storage

**Nota:** Il document scanner gestisce automaticamente i permessi fotocamera quando necessario.

## Build per Produzione

### iOS (App Store)
```bash
eas build --platform ios
```

### Android (Play Store)
```bash
eas build --platform android
```

## Configurazione EAS

1. Installa EAS CLI:
```bash
npm install -g @expo/eas-cli
```

2. Login:
```bash
eas login
```

3. Configura il progetto:
```bash
eas build:configure
```

## Variabili d'Ambiente

Le variabili d'ambiente devono essere prefissate con `EXPO_PUBLIC_` per essere accessibili nel client.

Esempio `.env`:
```
EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
# ... altre variabili
```

## Note Tecniche

- Utilizza Expo SDK 53
- React Native 0.79.5  
- **react-native-document-scanner-plugin** per scansione intelligente documenti
- Firebase v9+ (modular SDK)
- Supporta iOS 13+ e Android 6+
- Ottimizzato per dispositivi mobile con touchscreen

## 📊 Confronto Scanner Documenti

### ✅ react-native-document-scanner-plugin (ATTUALE)
- **Mantenimento**: Attivo (2024)
- **Expo Compatibility**: ✅ Supporta Development Build
- **Configurazione**: Semplice (plugin Expo automatico)
- **Funzionalità**: Scanner documenti con rilevamento bordi
- **Pro**: Moderno, supportato, facile setup
- **Contro**: Non funziona in Expo Go

### ❌ react-native-document-scanner (Michaelvilleneuve) - SCONSIGLIATO
- **Mantenimento**: ⚠️ **ABBANDONATO** (ultima release: 2017)
- **Expo Compatibility**: ❌ NON compatibile
- **Configurazione**: ⚠️ Complessa (OpenCV, manifest, linking manuale)
- **React Native**: ⚠️ Potenzialmente incompatibile con 0.79.5
- **Pro**: Live detection, filtri camera
- **Contro**: Obsoleto, richiede bare RN, configurazione complessa

### ❌ react-native-rectangle-scanner - ANCHE QUESTA DEPRECATA!
- **Stato**: ⚠️ **DEPRECATA UFFICIALMENTE** 
- **Raccomandazione degli autori**: "switch to react-native-document-scanner-plugin"
- **Motivo**: iOS Vision e Android Google Play Services sono superiori
- **Citazione ufficiale**: *"Both iOS Vision and Android Google Play Services allows you to use their built in document scanner, both are much much better than the capabilities of this package"*

**🎯 GLI AUTORI RACCOMANDANO LA TUA LIBRERIA ATTUALE!**

### 🚀 Alternative Moderne (se vuoi cambiare)
1. **react-native-vision-camera** + code scanning
   - Più completo, mantenuto attivamente
   - Supporta OCR con MLKit
   
2. **react-native-mlkit-ocr**
   - OCR specifico con Google MLKit
   - Funziona con Development Build

### 💡 Raccomandazione
**Mantieni `react-native-document-scanner-plugin`** - è la scelta migliore per il tuo progetto attuale!

## Troubleshooting

### Errori di Build
- Assicurati che tutte le dipendenze native siano installate
- Verifica le configurazioni nei plugin di `app.json`
- Controlla che i permessi siano correttamente dichiarati

### Problemi Firebase
- Verifica le credenziali in `.env`
- Controlla le regole di sicurezza Firestore
- Assicurati che Storage sia configurato correttamente

### Errori Fotocamera
- Testa su dispositivo fisico (non funziona su simulatore)
- Verifica che i permessi siano stati concessi
- Controlla la configurazione dei plugin Expo

### 🚨 Plugin Document Scanner Issues
Se il plugin `react-native-document-scanner-plugin` non sembra essere collegato:

**IMPORTANTE**: Questo plugin **NON FUNZIONA** con Expo Go! Richiede un Development Build personalizzato.

1. **Verifica configurazione app.json**:
   ```json
   {
     "plugins": [
       [
         "react-native-document-scanner-plugin",
         {
           "cameraPermission": "Allow Petrolis Driver to access your camera to scan trip documents"
         }
       ]
     ]
   }
   ```

2. **Assicurati che il plugin sia nelle dipendenze**:
   ```bash
   npm ls react-native-document-scanner-plugin
   ```

3. **SOLUZIONE 1: Crea un Development Build personalizzato** (RACCOMANDATO):
   ```bash
   # Installa EAS CLI se non lo hai
   npm install -g @expo/eas-cli
   
   # Login in EAS
   eas login
   
   # Configura il progetto
   eas build:configure
   
   # Crea development build per iOS
   eas build --platform ios --profile development --local
   
   # Installa l'app sul dispositivo e poi:
   npx expo start --dev-client
   ```

4. **SOLUZIONE 2: Build cloud** (più facile):
   ```bash
   # Crea development build su cloud
   eas build --platform ios --profile development
   
   # Scarica e installa l'app, poi:
   npx expo start --dev-client
   ```

5. **SOLUZIONE TEMPORANEA**: Usa expo-camera invece del document scanner:
   ```bash
   # Se vuoi testare subito con Expo Go
   # (ma senza la funzionalità di document scanning avanzata)
   npm start
   ```

5. **Problemi di TypeScript**: Il plugin ora usa enum corretti:
   ```typescript
   import DocumentScanner, { ResponseType, ScanDocumentResponseStatus } from 'react-native-document-scanner-plugin';
   
   const { scannedImages, status } = await DocumentScanner.scanDocument({
     responseType: ResponseType.ImageFilePath,
   });
   
   if (status === ScanDocumentResponseStatus.Success) {
     // Handle success
   }
   ```
// Utility functions for API calls
// Since we're in a mobile app, we'll make API calls to the web app's endpoints

const API_BASE_URL = 'http://localhost:3000'; // Change this to your actual web app URL

export const processTrip = async (tripData: {
  tripId: string;
  orderId: string;
  driverId: string;
  edasImageUrl: string;
  loadingNoteImageUrl: string;
  cartelloCounterImageUrl: string;
}) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/process-trip-documents`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(tripData),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error processing trip:', error);
    throw error;
  }
};

export const reprocessTrip = async (tripId: string) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/reprocess-trip-documents`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ tripId }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error reprocessing trip:', error);
    throw error;
  }
};
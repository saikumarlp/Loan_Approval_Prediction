import { v4 as uuidv4 } from 'uuid';

const APPLICATIONS_KEY = 'loan_applications';
const API_URL = 'http://127.0.0.1:5000';

export const loanService = {
  getApplications: (userId) => {
    const apps = localStorage.getItem(APPLICATIONS_KEY);
    const allApps = apps ? JSON.parse(apps) : [];
    if (userId) {
      return allApps.filter(app => app.userId === userId);
    }
    return allApps;
  },

  saveApplication: (applicationData, userId) => {
    const apps = localStorage.getItem(APPLICATIONS_KEY);
    const allApps = apps ? JSON.parse(apps) : [];
    
    const newApp = {
      id: uuidv4(),
      userId,
      ...applicationData,
      dateApplied: new Date().toISOString(),
    };

    allApps.push(newApp);
    localStorage.setItem(APPLICATIONS_KEY, JSON.stringify(allApps));
    return newApp;
  },

  deleteApplication: (appId) => {
    const apps = localStorage.getItem(APPLICATIONS_KEY);
    if (!apps) return;
    
    const allApps = JSON.parse(apps);
    const filteredApps = allApps.filter(app => app.id !== appId);
    localStorage.setItem(APPLICATIONS_KEY, JSON.stringify(filteredApps));
  },

  predictLoanApproval: async (data) => {
    try {
      const response = await fetch(`${API_URL}/predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      
      if (!response.ok) {
        throw new Error('Prediction server responded with an error.');
      }
      
      const result = await response.json();
      if (result.error) {
        throw new Error(result.error);
      }
      
      return result;
    } catch (error) {
      console.error("Error connecting to ML backend:", error);
      throw new Error("Unable to reach the prediction server. Ensure the Flask backend is running on port 5000.");
    }
  }
};

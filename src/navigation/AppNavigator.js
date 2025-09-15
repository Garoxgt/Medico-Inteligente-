import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import WelcomeScreen from '../screens/WelcomeScreen';
import PatientRegistrationScreen from '../screens/PatientRegistrationScreen';
import ConsultationScreen from '../screens/ConsultationScreen';
import SummaryScreen from '../screens/SummaryScreen';
import HistoryScreen from '../screens/MedicalHistoryScreen';

const Stack = createStackNavigator();

function AppNavigator() {
  return (
    <Stack.Navigator initialRouteName="Welcome">
      <Stack.Screen 
        name="Welcome" 
        component={WelcomeScreen} 
        options={{ title: 'Médico Inteligente' }}
      />
      <Stack.Screen 
        name="PatientRegistration" 
        component={PatientRegistrationScreen} 
        options={{ title: 'Registro de Paciente' }}
      />
      <Stack.Screen 
        name="Consultation" 
        component={ConsultationScreen} 
        options={{ title: 'Consulta Médica' }}
      />
      <Stack.Screen 
        name="Summary" 
        component={SummaryScreen} 
        options={{ title: 'Resumen de Consulta' }}
      />
      <Stack.Screen 
        name="History" 
        component={HistoryScreen} 
        options={{ title: 'Historial Médico' }}
      />
    </Stack.Navigator>
  );
}

export default AppNavigator;
import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Config from 'react-native-config';

interface ConsultationResponse {
  diagnosis: string;
  recommendations: string[];
  precautions: string[];
  shouldSeeDoctor: boolean;
}

const ConsultationScreen: React.FC = () => {
  const navigation = useNavigation();
  const [symptoms, setSymptoms] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState<ConsultationResponse | null>(null);
  const scrollViewRef = useRef<ScrollView>(null);

  const callOpenAI = async (prompt: string): Promise<string> => {
    try {
      // Aquí debes usar tu API key de OpenAI
      const apiKey = Config.OPENAI_API_KEY || 'tu-api-key-aqui';
      
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: `Eres un asistente médico virtual. Proporciona información médica general basada en los síntomas descritos. 
              IMPORTANTE: Siempre recuerda al usuario que esta es información general y que debe consultar a un médico real para un diagnóstico apropiado.
              Responde en formato JSON con la siguiente estructura:
              {
                "diagnosis": "posible condición o explicación de síntomas",
                "recommendations": ["recomendación 1", "recomendación 2", "..."],
                "precautions": ["precaución 1", "precaución 2", "..."],
                "shouldSeeDoctor": true/false
              }`
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.7,
          max_tokens: 500,
        }),
      });

      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error.message);
      }
      
      return data.choices[0].message.content;
    } catch (error) {
      console.error('Error calling OpenAI:', error);
      throw error;
    }
  };

  const handleConsultation = async () => {
    if (!symptoms.trim()) {
      Alert.alert('Error', 'Por favor describa los síntomas del paciente');
      return;
    }

    setIsLoading(true);
    setResponse(null);

    try {
      const prompt = `
        Síntomas del paciente: ${symptoms}
        ${additionalInfo ? `Información adicional: ${additionalInfo}` : ''}
        
        Por favor, proporciona un análisis médico general de estos síntomas.
      `;

      const aiResponse = await callOpenAI(prompt);
      const parsedResponse: ConsultationResponse = JSON.parse(aiResponse);
      
      setResponse(parsedResponse);
      
      // Guardar consulta en el historial
      const consultation = {
        id: Date.now().toString(),
        symptoms,
        additionalInfo,
        response: parsedResponse,
        date: new Date().toISOString(),
      };
      
      const existingConsultations = await AsyncStorage.getItem('consultations');
      const consultations = existingConsultations ? JSON.parse(existingConsultations) : [];
      consultations.push(consultation);
      await AsyncStorage.setItem('consultations', JSON.stringify(consultations));
      
      // Scroll to results
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
      
    } catch (error) {
      Alert.alert(
        'Error',
        'No se pudo procesar la consulta. Verifique su conexión a internet y la configuración de la API.',
        [{ text: 'OK' }]
      );
      console.error('Consultation error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderResponse = () => {
    if (!response) return null;

    return (
      <View style={styles.responseContainer}>
        <Text style={styles.responseTitle}>📋 Análisis Médico</Text>
        
        {/* Diagnóstico posible */}
        <View style={styles.responseSection}>
          <Text style={styles.sectionTitle}>Posible Diagnóstico:</Text>
          <Text style={styles.sectionContent}>{response.diagnosis}</Text>
        </View>

        {/* Recomendaciones */}
        <View style={styles.responseSection}>
          <Text style={styles.sectionTitle}>Recomendaciones:</Text>
          {response.recommendations.map((rec, index) => (
            <View key={index} style={styles.bulletPoint}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.bulletText}>{rec}</Text>
            </View>
          ))}
        </View>

        {/* Precauciones */}
        <View style={styles.responseSection}>
          <Text style={styles.sectionTitle}>Precauciones:</Text>
          {response.precautions.map((prec, index) => (
            <View key={index} style={styles.bulletPoint}>
              <Text style={styles.bullet}>⚠️</Text>
              <Text style={styles.bulletText}>{prec}</Text>
            </View>
          ))}
        </View>

        {/* Alerta de consulta médica */}
        {response.shouldSeeDoctor && (
          <View style={styles.alertBox}>
            <Icon name="warning" size={24} color="#DC2626" />
            <Text style={styles.alertText}>
              Se recomienda consultar a un médico profesional lo antes posible
            </Text>
          </View>
        )}

        {/* Disclaimer */}
        <View style={styles.disclaimer}>
          <Text style={styles.disclaimerText}>
            ⚕️ Esta información es solo orientativa y no reemplaza una consulta médica profesional.
          </Text>
        </View>
      </View>
    );
  };

  return (
    <LinearGradient
      colors={['#667EEA', '#764BA2']}
      style={styles.gradient}
    >
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView
            ref={scrollViewRef}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.card}>
              <Text style={styles.title}>Consulta Médica</Text>

              {/* Síntomas Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Síntomas del paciente</Text>
                <View style={styles.textAreaWrapper}>
                  <TextInput
                    style={styles.textArea}
                    placeholder="Describa los síntomas: dolor, duración, intensidad, factores que lo mejoran o empeoran..."
                    value={symptoms}
                    onChangeText={setSymptoms}
                    multiline
                    numberOfLines={5}
                    textAlignVertical="top"
                  />
                </View>
              </View>

              {/* Información adicional */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Información adicional</Text>
                <View style={styles.textAreaWrapper}>
                  <TextInput
                    style={[styles.textArea, { minHeight: 80 }]}
                    placeholder="Medicamentos actuales, actividades recientes, otros datos relevantes..."
                    value={additionalInfo}
                    onChangeText={setAdditionalInfo}
                    multiline
                    numberOfLines={3}
                    textAlignVertical="top"
                  />
                </View>
              </View>

              {/* Botón de consulta */}
              <TouchableOpacity
                style={[styles.button, isLoading && styles.buttonDisabled]}
                onPress={handleConsultation}
                disabled={isLoading}
                activeOpacity={0.8}
              >
                {isLoading ? (
                  <>
                    <ActivityIndicator color="#FFFFFF" />
                    <Text style={styles.buttonText}>Consultando IA...</Text>
                  </>
                ) : (
                  <>
                    <Icon name="psychology" size={24} color="#FFFFFF" />
                    <Text style={styles.buttonText}>Consultar con IA</Text>
                  </>
                )}
              </TouchableOpacity>

              {/* Respuesta de la IA */}
              {renderResponse()}

              {/* Botón volver */}
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => navigation.goBack()}
                activeOpacity={0.7}
              >
                <Icon name="arrow-back" size={20} color="#6B7280" />
                <Text style={styles.backButtonText}>Volver al Inicio</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    paddingTop: 10,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 25,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 25,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  textAreaWrapper: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    padding: 12,
  },
  textArea: {
    minHeight: 120,
    fontSize: 16,
    color: '#1F2937',
    textAlignVertical: 'top',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#06B6D4',
    padding: 16,
    borderRadius: 12,
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 10,
  },
  responseContainer: {
    marginTop: 25,
    padding: 20,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
  },
  responseTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 15,
    textAlign: 'center',
  },
  responseSection: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  sectionContent: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
  },
  bulletPoint: {
    flexDirection: 'row',
    marginBottom: 5,
    paddingLeft: 10,
  },
  bullet: {
    fontSize: 14,
    marginRight: 8,
  },
  bulletText: {
    fontSize: 14,
    color: '#4B5563',
    flex: 1,
    lineHeight: 20,
  },
  alertBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    padding: 12,
    borderRadius: 8,
    marginTop: 15,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  alertText: {
    flex: 1,
    marginLeft: 10,
    color: '#991B1B',
    fontSize: 14,
    fontWeight: '500',
  },
  disclaimer: {
    marginTop: 15,
    padding: 10,
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  disclaimerText: {
    fontSize: 12,
    color: '#1E40AF',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    padding: 10,
  },
  backButtonText: {
    color: '#6B7280',
    fontSize: 14,
    marginLeft: 5,
  },
});

export default ConsultationScreen;
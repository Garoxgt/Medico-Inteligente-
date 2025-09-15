// src/screens/SummaryScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  StyleSheet,
  Share,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SummaryScreen = ({ route, navigation }) => {
  const { summary, messages } = route.params;
  const [isSaving, setIsSaving] = useState(false);

  const getUrgencyColor = (urgency) => {
    switch (urgency?.toLowerCase()) {
      case 'alta': return '#F44336';
      case 'media': return '#FF9800';
      case 'baja': return '#4CAF50';
      default: return '#2196F3';
    }
  };

  const getUrgencyIcon = (urgency) => {
    switch (urgency?.toLowerCase()) {
      case 'alta': return '🚨';
      case 'media': return '⚠️';
      case 'baja': return '✅';
      default: return 'ℹ️';
    }
  };

  const saveConsultation = async () => {
    setIsSaving(true);
    try {
      const consultationData = {
        id: Date.now(),
        date: new Date().toISOString(),
        summary,
        messages,
        timestamp: new Date().toLocaleString('es-ES'),
      };

      // Obtener consultas previas
      const existingConsultations = await AsyncStorage.getItem('consultations');
      const consultations = existingConsultations ? JSON.parse(existingConsultations) : [];
      
      // Agregar nueva consulta
      consultations.unshift(consultationData);
      
      // Mantener solo las últimas 10 consultas
      const limitedConsultations = consultations.slice(0, 10);
      
      await AsyncStorage.setItem('consultations', JSON.stringify(limitedConsultations));
      
      Alert.alert(
        'Consulta Guardada',
        'La consulta ha sido guardada en tu historial',
        [{ text: 'OK' }]
      );
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar la consulta');
      console.error('Error guardando consulta:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const shareReport = async () => {
    try {
      const reportText = `
REPORTE MÉDICO PRELIMINAR
Fecha: ${new Date().toLocaleString('es-ES')}

RESUMEN DE SÍNTOMAS:
${summary.resumen}

POSIBLES DIAGNÓSTICOS PRELIMINARES:
${summary.posiblesDiagnosticos?.map((diag, index) => `${index + 1}. ${diag}`).join('\n')}

RECOMENDACIONES:
${summary.recomendaciones?.map((rec, index) => `${index + 1}. ${rec}`).join('\n')}

URGENCIA: ${summary.urgencia?.toUpperCase()}

CONSULTA MÉDICA:
${summary.consultaMedica}

IMPORTANTE: Este es un reporte preliminar generado por IA. Siempre consulte con un médico profesional para diagnósticos definitivos.
      `;

      await Share.share({
        message: reportText,
        title: 'Reporte Médico Preliminar',
      });
    } catch (error) {
      console.error('Error compartiendo reporte:', error);
    }
  };

  const startNewConsultation = () => {
    Alert.alert(
      'Nueva Consulta',
      '¿Deseas iniciar una nueva consulta médica?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sí, nueva consulta',
          onPress: () => navigation.navigate('Consultation')
        }
      ]
    );
  };

  if (!summary) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Error al cargar el resumen</Text>
        <TouchableOpacity 
          style={styles.button}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.buttonText}>Volver</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Resumen de Consulta</Text>
        <Text style={styles.date}>
          {new Date().toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })}
        </Text>
      </View>

      <View style={styles.content}>
        {/* Nivel de Urgencia */}
        <View style={[
          styles.urgencyCard,
          { borderLeftColor: getUrgencyColor(summary.urgencia) }
        ]}>
          <View style={styles.urgencyHeader}>
            <Text style={styles.urgencyIcon}>
              {getUrgencyIcon(summary.urgencia)}
            </Text>
            <Text style={styles.urgencyTitle}>
              Nivel de Urgencia: {summary.urgencia?.toUpperCase()}
            </Text>
          </View>
          <Text style={styles.urgencyDescription}>
            {summary.urgencia === 'alta' && 'Se recomienda atención médica inmediata'}
            {summary.urgencia === 'media' && 'Se recomienda consulta médica en 24-48 horas'}
            {summary.urgencia === 'baja' && 'Programar consulta médica de rutina'}
          </Text>
        </View>

        {/* Resumen de Síntomas */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📋 Resumen de Síntomas</Text>
          <Text style={styles.sectionContent}>{summary.resumen}</Text>
        </View>

        {/* Posibles Diagnósticos */}
        {summary.posiblesDiagnosticos && summary.posiblesDiagnosticos.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🔍 Posibles Diagnósticos Preliminares</Text>
            {summary.posiblesDiagnosticos.map((diagnostico, index) => (
              <View key={index} style={styles.listItem}>
                <Text style={styles.listNumber}>{index + 1}.</Text>
                <Text style={styles.listText}>{diagnostico}</Text>
              </View>
            ))}
            <View style={styles.disclaimer}>
              <Text style={styles.disclaimerText}>
                ⚠️ Estos son diagnósticos preliminares generados por IA. 
                Solo un médico profesional puede proporcionar un diagnóstico definitivo.
              </Text>
            </View>
          </View>
        )}

        {/* Recomendaciones */}
        {summary.recomendaciones && summary.recomendaciones.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>💡 Recomendaciones Inmediatas</Text>
            {summary.recomendaciones.map((recomendacion, index) => (
              <View key={index} style={styles.listItem}>
                <Text style={styles.listNumber}>{index + 1}.</Text>
                <Text style={styles.listText}>{recomendacion}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Consulta Médica */}
        {summary.consultaMedica && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🏥 Sobre la Consulta Médica</Text>
            <Text style={styles.sectionContent}>{summary.consultaMedica}</Text>
          </View>
        )}
      </View>

      {/* Botones de Acción */}
      <View style={styles.actionButtons}>
        <TouchableOpacity 
          style={[styles.actionButton, styles.saveButton]}
          onPress={saveConsultation}
          disabled={isSaving}
        >
          <Text style={styles.actionButtonText}>
            {isSaving ? 'Guardando...' : '💾 Guardar Consulta'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.actionButton, styles.shareButton]}
          onPress={shareReport}
        >
          <Text style={styles.actionButtonText}>📤 Compartir Reporte</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.actionButton, styles.newConsultationButton]}
          onPress={startNewConsultation}
        >
          <Text style={styles.actionButtonText}>🩺 Nueva Consulta</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Este reporte ha sido generado por inteligencia artificial y tiene propósitos 
          informativos únicamente. No reemplaza el criterio médico profesional.
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#2196F3',
    padding: 20,
    paddingTop: 40,
  },
  title: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
  },
  date: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    marginTop: 4,
  },
  content: {
    padding: 16,
  },
  urgencyCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 6,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  urgencyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  urgencyIcon: {
    fontSize: 24,
    marginRight: 8,
  },
  urgencyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  urgencyDescription: {
    fontSize: 14,
    color: '#666',
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  sectionContent: {
    fontSize: 16,
    color: '#555',
    lineHeight: 24,
  },
  listItem: {
    flexDirection: 'row',
    marginBottom: 8,
    alignItems: 'flex-start',
  },
  listNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2196F3',
    marginRight: 8,
    minWidth: 20,
  },
  listText: {
    fontSize: 16,
    color: '#555',
    flex: 1,
    lineHeight: 22,
  },
  disclaimer: {
    backgroundColor: '#FFF3CD',
    padding: 12,
    borderRadius: 6,
    marginTop: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FFC107',
  },
  disclaimerText: {
    fontSize: 14,
    color: '#856404',
    lineHeight: 20,
  },
  actionButtons: {
    padding: 16,
    gap: 12,
  },
  actionButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButton: {
    backgroundColor: '#4CAF50',
  },
  shareButton: {
    backgroundColor: '#FF9800',
  },
  newConsultationButton: {
    backgroundColor: '#2196F3',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    padding: 16,
    backgroundColor: 'rgba(0,0,0,0.05)',
    marginTop: 20,
  },
  footerText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    lineHeight: 18,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#F44336',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#2196F3',
    padding: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default SummaryScreen;
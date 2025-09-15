import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
  FlatList,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Consultation {
  id: string;
  symptoms: string;
  additionalInfo: string;
  response: {
    diagnosis: string;
    recommendations: string[];
    precautions: string[];
    shouldSeeDoctor: boolean;
  };
  date: string;
}

const MedicalHistoryScreen: React.FC = () => {
  const navigation = useNavigation();
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadConsultations();
  }, []);

  const loadConsultations = async () => {
    try {
      const stored = await AsyncStorage.getItem('consultations');
      if (stored) {
        const data = JSON.parse(stored);
        // Ordenar por fecha más reciente primero
        data.sort((a: Consultation, b: Consultation) => 
          new Date(b.date).getTime() - new Date(a.date).getTime()
        );
        setConsultations(data);
      }
    } catch (error) {
      console.error('Error loading consultations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleExpanded = (id: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedItems(newExpanded);
  };

  const deleteConsultation = (id: string) => {
    Alert.alert(
      'Confirmar eliminación',
      '¿Está seguro de que desea eliminar esta consulta del historial?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              const filtered = consultations.filter(c => c.id !== id);
              setConsultations(filtered);
              await AsyncStorage.setItem('consultations', JSON.stringify(filtered));
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar la consulta');
            }
          },
        },
      ],
    );
  };

  const clearHistory = () => {
    Alert.alert(
      'Limpiar historial',
      '¿Está seguro de que desea eliminar todo el historial médico?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar todo',
          style: 'destructive',
          onPress: async () => {
            try {
              setConsultations([]);
              await AsyncStorage.removeItem('consultations');
              Alert.alert('Éxito', 'Historial eliminado correctamente');
            } catch (error) {
              Alert.alert('Error', 'No se pudo limpiar el historial');
            }
          },
        },
      ],
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderConsultation = ({ item }: { item: Consultation }) => {
    const isExpanded = expandedItems.has(item.id);

    return (
      <TouchableOpacity
        style={styles.consultationCard}
        onPress={() => toggleExpanded(item.id)}
        activeOpacity={0.7}
      >
        <View style={styles.consultationHeader}>
          <View style={styles.headerLeft}>
            <Icon name="medical-services" size={24} color="#3B82F6" />
            <View style={styles.headerInfo}>
              <Text style={styles.consultationDate}>{formatDate(item.date)}</Text>
              <Text style={styles.consultationSymptoms} numberOfLines={isExpanded ? undefined : 1}>
                {item.symptoms}
              </Text>
            </View>
          </View>
          <Icon 
            name={isExpanded ? 'expand-less' : 'expand-more'} 
            size={24} 
            color="#6B7280" 
          />
        </View>

        {isExpanded && (
          <View style={styles.consultationDetails}>
            {/* Diagnóstico */}
            <View style={styles.detailSection}>
              <Text style={styles.detailTitle}>📋 Diagnóstico:</Text>
              <Text style={styles.detailContent}>{item.response.diagnosis}</Text>
            </View>

            {/* Recomendaciones */}
            <View style={styles.detailSection}>
              <Text style={styles.detailTitle}>💊 Recomendaciones:</Text>
              {item.response.recommendations.map((rec, index) => (
                <Text key={index} style={styles.bulletItem}>• {rec}</Text>
              ))}
            </View>

            {/* Precauciones */}
            <View style={styles.detailSection}>
              <Text style={styles.detailTitle}>⚠️ Precauciones:</Text>
              {item.response.precautions.map((prec, index) => (
                <Text key={index} style={styles.bulletItem}>• {prec}</Text>
              ))}
            </View>

            {/* Alerta médica */}
            {item.response.shouldSeeDoctor && (
              <View style={styles.doctorAlert}>
                <Icon name="warning" size={20} color="#DC2626" />
                <Text style={styles.doctorAlertText}>
                  Se recomendó consulta médica profesional
                </Text>
              </View>
            )}

            {/* Botón eliminar */}
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => deleteConsultation(item.id)}
            >
              <Icon name="delete" size={20} color="#DC2626" />
              <Text style={styles.deleteButtonText}>Eliminar consulta</Text>
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const EmptyState = () => (
    <View style={styles.emptyState}>
      <Icon name="folder-open" size={80} color="#D1D5DB" />
      <Text style={styles.emptyStateTitle}>No hay consultas registradas</Text>
      <Text style={styles.emptyStateText}>
        Las consultas médicas realizadas aparecerán aquí
      </Text>
      <TouchableOpacity
        style={styles.newConsultationButton}
        onPress={() => navigation.navigate('Consultation' as never)}
      >
        <Icon name="add-circle" size={24} color="#FFFFFF" />
        <Text style={styles.newConsultationButtonText}>Nueva Consulta</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <LinearGradient
      colors={['#667EEA', '#764BA2']}
      style={styles.gradient}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          {/* Header con estadísticas */}
          <View style={styles.statsCard}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{consultations.length}</Text>
              <Text style={styles.statLabel}>Total consultas</Text>
            </View>
            {consultations.length > 0 && (
              <TouchableOpacity
                style={styles.clearButton}
                onPress={clearHistory}
              >
                <Icon name="delete-sweep" size={20} color="#DC2626" />
                <Text style={styles.clearButtonText}>Limpiar</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Lista de consultas */}
          {consultations.length === 0 ? (
            <EmptyState />
          ) : (
            <FlatList
              data={consultations}
              renderItem={renderConsultation}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
            />
          )}

          {/* Botón flotante */}
          <TouchableOpacity
            style={styles.fab}
            onPress={() => navigation.navigate('Consultation' as never)}
            activeOpacity={0.8}
          >
            <Icon name="add" size={28} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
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
  content: {
    flex: 1,
    padding: 20,
  },
  statsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#3B82F6',
  },
  statLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
  },
  clearButtonText: {
    color: '#DC2626',
    fontSize: 14,
    marginLeft: 5,
  },
  listContent: {
    paddingBottom: 80,
  },
  consultationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 15,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  consultationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerInfo: {
    marginLeft: 12,
    flex: 1,
  },
  consultationDate: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },
  consultationSymptoms: {
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '500',
  },
  consultationDetails: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  detailSection: {
    marginBottom: 12,
  },
  detailTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 6,
  },
  detailContent: {
    fontSize: 13,
    color: '#4B5563',
    lineHeight: 18,
  },
  bulletItem: {
    fontSize: 13,
    color: '#4B5563',
    marginLeft: 10,
    marginBottom: 4,
    lineHeight: 18,
  },
  doctorAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
  },
  doctorAlertText: {
    fontSize: 12,
    color: '#991B1B',
    marginLeft: 8,
    flex: 1,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    padding: 8,
  },
  deleteButtonText: {
    color: '#DC2626',
    fontSize: 13,
    marginLeft: 5,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 40,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#4B5563',
    marginTop: 20,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    marginBottom: 30,
  },
  newConsultationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3B82F6',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  newConsultationButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
});

export default MedicalHistoryScreen;
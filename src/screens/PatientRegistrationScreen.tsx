import React, { useState } from 'react';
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
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { Picker } from '@react-native-picker/picker';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface PatientData {
  id: string;
  name: string;
  age: string;
  gender: string;
  medicalHistory: string;
  createdAt: string;
}

const PatientRegistrationScreen: React.FC = () => {
  const navigation = useNavigation();
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [medicalHistory, setMedicalHistory] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = (): boolean => {
    if (!name.trim()) {
      Alert.alert('Error', 'Por favor ingrese el nombre del paciente');
      return false;
    }
    if (!age.trim() || isNaN(Number(age)) || Number(age) <= 0) {
      Alert.alert('Error', 'Por favor ingrese una edad válida');
      return false;
    }
    if (!gender) {
      Alert.alert('Error', 'Por favor seleccione el género');
      return false;
    }
    return true;
  };

  const handleRegisterPatient = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const newPatient: PatientData = {
        id: Date.now().toString(),
        name: name.trim(),
        age: age.trim(),
        gender,
        medicalHistory: medicalHistory.trim(),
        createdAt: new Date().toISOString(),
      };

      // Guardar en AsyncStorage
      const existingPatients = await AsyncStorage.getItem('patients');
      const patients = existingPatients ? JSON.parse(existingPatients) : [];
      patients.push(newPatient);
      await AsyncStorage.setItem('patients', JSON.stringify(patients));

      Alert.alert(
        'Éxito',
        'Paciente registrado correctamente',
        [
          {
            text: 'OK',
            onPress: () => {
              // Limpiar formulario
              setName('');
              setAge('');
              setGender('');
              setMedicalHistory('');
              navigation.goBack();
            },
          },
        ],
      );
    } catch (error) {
      Alert.alert('Error', 'No se pudo registrar el paciente');
      console.error('Error registering patient:', error);
    } finally {
      setIsLoading(false);
    }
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
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.card}>
              <Text style={styles.title}>Registro de Paciente</Text>

              {/* Nombre Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Nombre completo</Text>
                <View style={styles.inputWrapper}>
                  <Icon name="person" size={20} color="#6B7280" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Ej: Juan Pérez"
                    value={name}
                    onChangeText={setName}
                    autoCapitalize="words"
                  />
                </View>
              </View>

              {/* Edad Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Edad</Text>
                <View style={styles.inputWrapper}>
                  <Icon name="cake" size={20} color="#6B7280" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Ej: 35"
                    value={age}
                    onChangeText={setAge}
                    keyboardType="numeric"
                    maxLength={3}
                  />
                </View>
              </View>

              {/* Género Picker */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Género</Text>
                <View style={styles.pickerWrapper}>
                  <Icon name="wc" size={20} color="#6B7280" style={styles.inputIcon} />
                  <Picker
                    selectedValue={gender}
                    onValueChange={setGender}
                    style={styles.picker}
                  >
                    <Picker.Item label="Seleccionar" value="" />
                    <Picker.Item label="Masculino" value="masculino" />
                    <Picker.Item label="Femenino" value="femenino" />
                    <Picker.Item label="Otro" value="otro" />
                  </Picker>
                </View>
              </View>

              {/* Antecedentes médicos */}
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Antecedentes médicos</Text>
                <View style={styles.textAreaWrapper}>
                  <TextInput
                    style={styles.textArea}
                    placeholder="Describa condiciones médicas previas, alergias, medicamentos..."
                    value={medicalHistory}
                    onChangeText={setMedicalHistory}
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                  />
                </View>
              </View>

              {/* Botón de registro */}
              <TouchableOpacity
                style={[styles.button, isLoading && styles.buttonDisabled]}
                onPress={handleRegisterPatient}
                disabled={isLoading}
                activeOpacity={0.8}
              >
                <Icon name="check-circle" size={24} color="#FFFFFF" />
                <Text style={styles.buttonText}>
                  {isLoading ? 'Registrando...' : 'Registrar Paciente'}
                </Text>
              </TouchableOpacity>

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
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    paddingHorizontal: 12,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: 50,
    fontSize: 16,
    color: '#1F2937',
  },
  pickerWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    paddingLeft: 12,
  },
  picker: {
    flex: 1,
    height: 50,
  },
  textAreaWrapper: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    padding: 12,
  },
  textArea: {
    minHeight: 100,
    fontSize: 16,
    color: '#1F2937',
    textAlignVertical: 'top',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3B82F6',
    padding: 16,
    borderRadius: 12,
    marginTop: 20,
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
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 15,
    padding: 10,
  },
  backButtonText: {
    color: '#6B7280',
    fontSize: 14,
    marginLeft: 5,
  },
});

export default PatientRegistrationScreen;
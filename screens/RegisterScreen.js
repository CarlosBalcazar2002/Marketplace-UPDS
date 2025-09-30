import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  Animated,
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import axios from 'axios';
import { API_URL } from '../config';

export default function RegisterScreen({ navigation }) {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [telefono, setTelefono] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Validaciones
  const validateNombre = (nombre) => {
    if (!nombre.trim()) return 'El nombre es obligatorio';
    if (nombre.length < 3) return 'El nombre debe tener al menos 3 caracteres';
    if (nombre.length > 100) return 'El nombre no puede exceder los 100 caracteres';
    const regex = /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s]+$/;
    if (!regex.test(nombre)) return 'El nombre no puede contener símbolos especiales';
    return null;
  };

  const validateEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) return 'El email es obligatorio';
    if (!regex.test(email)) return 'Ingresa un email válido';
    if (email.length > 255) return 'El email no puede exceder los 255 caracteres';
    return null;
  };

  const validatePassword = (password) => {
    if (!password) return 'La contraseña es obligatoria';
    if (password.length < 6) return 'Debe tener al menos 6 caracteres';
    const regex = /^[a-zA-Z0-9]+$/;
    if (!regex.test(password)) return 'La contraseña solo puede contener letras y números';
    return null;
  };

  const validateTelefono = (telefono) => {
    if (!telefono) return 'El teléfono es obligatorio';
    const regex = /^\d{7,15}$/;
    if (!regex.test(telefono)) return 'El teléfono debe contener solo números (7-15 dígitos)';
    return null;
  };

  const validateForm = () => {
    const newErrors = {};
    newErrors.nombre = validateNombre(nombre);
    newErrors.email = validateEmail(email);
    newErrors.password = validatePassword(password);
    newErrors.telefono = validateTelefono(telefono);

    setErrors(
      Object.keys(newErrors).reduce((acc, key) => {
        if (newErrors[key]) acc[key] = newErrors[key];
        return acc;
      }, {})
    );
    return Object.keys(newErrors).every((key) => !newErrors[key]);
  };

  const clearError = (field) => {
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    setLoading(true);

    try {
      console.log('Enviando solicitud a:', `${API_URL}/auth/register`);
      const response = await axios.post(`${API_URL}/auth/register`, {
        nombre,
        email: email.trim(),
        password,
        telefono,
      });

      console.log('Respuesta del servidor:', response.data);

      if (response.data.success) {
        Alert.alert(
          'Éxito',
          'Registro exitoso. Ahora puedes iniciar sesión.',
          [{ text: 'OK', onPress: () => navigation.navigate('Login') }]
        );
      } else {
        const backendErrors = response.data.errors || {};
        setErrors(backendErrors);
        if (backendErrors.general) {
          Alert.alert('Error', backendErrors.general);
        }
      }
    } catch (error) {
      console.error('Error en el registro:', error.message);
      let msg = 'No se pudo conectar con el servidor';
      if (error.response?.data?.errors?.general) {
        msg = error.response.data.errors.general;
      }
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <LinearGradient colors={['#003366', '#004080', '#0056b3']} style={styles.gradient}>
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View
            style={[
              styles.logoContainer,
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
            ]}
          >
            <View style={styles.logoCircle}>
              <FontAwesome5 name="user-plus" size={50} color="#D4AF37" />
            </View>
            <Text style={styles.logoText}>Crear Cuenta</Text>
            <Text style={styles.welcomeText}>Únete a UPDS Marketplace</Text>
          </Animated.View>

          <Animated.View
            style={[
              styles.formContainer,
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
            ]}
          >
            <Text style={styles.title}>Registro</Text>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Nombre</Text>
              <View style={[styles.inputWrapper, errors.nombre && styles.inputError]}>
                <FontAwesome5 name="user" size={16} color="#6c757d" style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="Tu nombre completo"
                  value={nombre}
                  onChangeText={(v) => {
                    setNombre(v);
                    clearError('nombre');
                  }}
                  editable={!loading}
                />
              </View>
              {errors.nombre && <Text style={styles.errorText}>{errors.nombre}</Text>}
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Email</Text>
              <View style={[styles.inputWrapper, errors.email && styles.inputError]}>
                <FontAwesome5 name="envelope" size={16} color="#6c757d" style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="correo@upds.edu.bo"
                  value={email}
                  onChangeText={(v) => {
                    setEmail(v);
                    clearError('email');
                  }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  editable={!loading}
                />
              </View>
              {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Contraseña</Text>
              <View style={[styles.inputWrapper, errors.password && styles.inputError]}>
                <FontAwesome5 name="lock" size={16} color="#6c757d" style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="Tu contraseña"
                  secureTextEntry
                  value={password}
                  onChangeText={(v) => {
                    setPassword(v);
                    clearError('password');
                  }}
                  editable={!loading}
                />
              </View>
              {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Teléfono</Text>
              <View style={[styles.inputWrapper, errors.telefono && styles.inputError]}>
                <FontAwesome5 name="phone" size={16} color="#6c757d" style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="Ej: 70012345"
                  value={telefono}
                  onChangeText={(v) => {
                    setTelefono(v);
                    clearError('telefono');
                  }}
                  keyboardType="phone-pad"
                  editable={!loading}
                />
              </View>
              {errors.telefono && <Text style={styles.errorText}>{errors.telefono}</Text>}
            </View>

            <TouchableOpacity
              style={[
                styles.loginButton,
                (loading || Object.keys(errors).length > 0) && styles.loginButtonDisabled,
              ]}
              onPress={handleRegister}
              disabled={loading || Object.keys(errors).length > 0}
              activeOpacity={0.8}
            >
              <Text style={styles.loginButtonText}>
                {loading ? 'Registrando...' : 'Registrarse'}
              </Text>
            </TouchableOpacity>

            <View style={styles.registerContainer}>
              <Text style={styles.registerQuestion}>¿Ya tienes cuenta?</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')} disabled={loading}>
                <Text style={styles.registerLink}>Inicia sesión aquí</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  gradient: { flex: 1 },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  logoContainer: { alignItems: 'center', marginBottom: 40 },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  logoText: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginBottom: 8 },
  welcomeText: { fontSize: 16, color: '#D4AF37', opacity: 0.9 },
  formContainer: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 20,
    padding: 30,
  },
  title: { fontSize: 24, fontWeight: 'bold', color: '#003366', textAlign: 'center', marginBottom: 30 },
  inputContainer: { marginBottom: 20 },
  label: { fontSize: 16, fontWeight: '600', color: '#003366', marginBottom: 8 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e9ecef',
    paddingHorizontal: 15,
    height: 55,
  },
  inputError: { borderColor: '#dc3545', backgroundColor: '#fff5f5' },
  inputIcon: { marginRight: 12 },
  textInput: { flex: 1, fontSize: 16, color: '#495057' },
  errorText: {
    fontSize: 14,
    color: '#dc3545',
    marginTop: 5,
    backgroundColor: '#fff5f5',
    padding: 5,
    borderRadius: 5,
  },
  loginButton: {
    backgroundColor: '#003366',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 25,
  },
  loginButtonDisabled: { backgroundColor: '#6c757d' },
  loginButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  registerContainer: { alignItems: 'center' },
  registerQuestion: { fontSize: 16, color: '#6c757d', marginBottom: 5 },
  registerLink: { fontSize: 16, color: '#D4AF37', fontWeight: 'bold', textDecorationLine: 'underline' },
});
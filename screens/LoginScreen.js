import React, { useState, useRef } from 'react';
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
  Dimensions,
  Animated,
  Image
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import axios from 'axios';
import { API_URL } from '../config';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  React.useEffect(() => {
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
      })
    ]).start();
  }, []);

  // Validaciones
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      return 'El email es obligatorio';
    }
    if (!emailRegex.test(email)) {
      return 'Ingresa un email válido';
    }
    return null;
  };

  const validatePassword = (password) => {
    if (!password) {
      return 'La contraseña es obligatoria';
    }
    if (password.length < 6) {
      return 'La contraseña debe tener al menos 6 caracteres';
    }
    return null;
  };

  const validateForm = () => {
    const newErrors = {};
    
    const emailError = validateEmail(email);
    const passwordError = validatePassword(password);
    
    if (emailError) newErrors.email = emailError;
    if (passwordError) newErrors.password = passwordError;
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const clearError = (field) => {
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleEmailChange = (value) => {
    setEmail(value.toLowerCase().trim());
    clearError('email');
  };

  const handlePasswordChange = (value) => {
    setPassword(value);
    clearError('password');
  };

  const handleLogin = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    
    console.log('handleLogin: Iniciando solicitud de login a', `${API_URL}/auth/login`);
    console.log('handleLogin: Datos enviados:', { email, password: '***' });

    try {
      const response = await axios.post(`${API_URL}/auth/login`, {
        email: email.trim(),
        password,
      }, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 15000, // Aumentado a 15 segundos
      });

      console.log('handleLogin: Respuesta del servidor:', {
        ...response.data,
        token: response.data.token ? '***' : 'no token'
      });

      if (response.data.success) {
        // Validar que el token existe
        if (!response.data.token) {
          throw new Error('Token no recibido del servidor');
        }

        // Guardar datos en AsyncStorage
        await AsyncStorage.setItem('token', response.data.token);
        
        const userName = response.data.user?.nombre || 
                        response.data.user?.name || 
                        email.split('@')[0] || 
                        'Usuario';
                        
        const userEmail = response.data.user?.email || email;
        
        await AsyncStorage.setItem('nombre', userName);
        await AsyncStorage.setItem('email', userEmail);
        
        // Guardar datos adicionales si existen
        if (response.data.user?.id) {
          await AsyncStorage.setItem('user_id', response.data.user.id.toString());
        }
        
        console.log('handleLogin: Login exitoso, datos guardados');
        
        // Animación de éxito
        Alert.alert(
          '¡Bienvenido!', 
          `Hola ${userName}, inicio de sesión exitoso`,
          [
            {
              text: 'Continuar',
              onPress: () => navigation.replace('Home') // replace para evitar volver atrás
            }
          ]
        );
        
      } else {
        const errorMessage = response.data.error || response.data.message || 'Credenciales incorrectas';
        Alert.alert('Error de autenticación', errorMessage);
      }
      
    } catch (error) {
      console.error('handleLogin: Error en la solicitud:', error);
      
      let errorMessage = 'Error de conexión';
      
      if (error.response) {
        // Error del servidor
        const status = error.response.status;
        const serverError = error.response.data?.error || error.response.data?.message;
        
        switch (status) {
          case 400:
            errorMessage = 'Datos inválidos. Verifica tu email y contraseña.';
            break;
          case 401:
            errorMessage = 'Credenciales incorrectas. Verifica tu email y contraseña.';
            break;
          case 404:
            errorMessage = 'Servicio no disponible. Contacta al administrador.';
            break;
          case 500:
            errorMessage = 'Error del servidor. Intenta más tarde.';
            break;
          default:
            errorMessage = serverError || `Error del servidor (${status})`;
        }
        
        console.error('handleLogin: Error del servidor:', {
          status,
          data: error.response.data
        });
        
      } else if (error.code === 'ECONNABORTED') {
        errorMessage = 'Tiempo de espera agotado. Verifica tu conexión a internet.';
        console.error('handleLogin: Timeout - servidor no responde');
        
      } else if (error.message.includes('Network Error')) {
        errorMessage = 'Sin conexión a internet. Verifica tu red.';
        console.error('handleLogin: Error de red');
        
      } else {
        errorMessage = error.message || 'Error inesperado. Intenta nuevamente.';
        console.error('handleLogin: Error inesperado:', error);
      }
      
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    Alert.alert(
      'Recuperar contraseña',
      'Funcionalidad próximamente disponible. Contacta al administrador.',
      [{ text: 'OK' }]
    );
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <LinearGradient
        colors={['#003366', '#004080', '#0056b3']}
        style={styles.gradient}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View 
            style={[
              styles.logoContainer,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            <View style={styles.logoCircle}>
              <FontAwesome5 name="graduation-cap" size={50} color="#D4AF37" />
            </View>
            <Text style={styles.logoText}>UPDS Marketplace</Text>
            <Text style={styles.welcomeText}>Bienvenido de vuelta</Text>
          </Animated.View>

          <Animated.View 
            style={[
              styles.formContainer,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            <Text style={styles.title}>Iniciar Sesión</Text>

            {/* Campo Email */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Email</Text>
              <View style={[styles.inputWrapper, errors.email && styles.inputError]}>
                <FontAwesome5 name="envelope" size={16} color="#6c757d" style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="tu-email@upds.edu.bo"
                  placeholderTextColor="#6c757d"
                  value={email}
                  onChangeText={handleEmailChange}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  editable={!loading}
                />
              </View>
              {errors.email && (
                <View style={styles.errorContainer}>
                  <FontAwesome5 name="exclamation-circle" size={14} color="#dc3545" />
                  <Text style={styles.errorText}>{errors.email}</Text>
                </View>
              )}
            </View>

            {/* Campo Contraseña */}
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Contraseña</Text>
              <View style={[styles.inputWrapper, errors.password && styles.inputError]}>
                <FontAwesome5 name="lock" size={16} color="#6c757d" style={styles.inputIcon} />
                <TextInput
                  style={styles.textInput}
                  placeholder="Tu contraseña"
                  placeholderTextColor="#6c757d"
                  value={password}
                  onChangeText={handlePasswordChange}
                  secureTextEntry={!showPassword}
                  autoComplete="password"
                  editable={!loading}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.eyeIcon}
                  disabled={loading}
                >
                  <FontAwesome5 
                    name={showPassword ? "eye-slash" : "eye"} 
                    size={16} 
                    color="#6c757d" 
                  />
                </TouchableOpacity>
              </View>
              {errors.password && (
                <View style={styles.errorContainer}>
                  <FontAwesome5 name="exclamation-circle" size={14} color="#dc3545" />
                  <Text style={styles.errorText}>{errors.password}</Text>
                </View>
              )}
            </View>

            {/* Olvidé mi contraseña */}
            <TouchableOpacity 
              style={styles.forgotContainer}
              onPress={handleForgotPassword}
              disabled={loading}
            >
              <Text style={styles.forgotText}>¿Olvidaste tu contraseña?</Text>
            </TouchableOpacity>

            {/* Botón de inicio de sesión */}
            <TouchableOpacity 
              style={[styles.loginButton, loading && styles.loginButtonDisabled]}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <View style={styles.loadingContainer}>
                  <FontAwesome5 name="spinner" size={18} color="#fff" />
                  <Text style={styles.loginButtonText}>Verificando...</Text>
                </View>
              ) : (
                <View style={styles.buttonContent}>
                  <FontAwesome5 name="sign-in-alt" size={18} color="#fff" />
                  <Text style={styles.loginButtonText}>Iniciar Sesión</Text>
                </View>
              )}
            </TouchableOpacity>

            {/* Link de registro */}
            <View style={styles.registerContainer}>
              <Text style={styles.registerQuestion}>¿No tienes cuenta?</Text>
              <TouchableOpacity 
                onPress={() => navigation.navigate('Register')}
                disabled={loading}
              >
                <Text style={styles.registerLink}>Regístrate aquí</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  logoText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  welcomeText: {
    fontSize: 16,
    color: '#D4AF37',
    opacity: 0.9,
  },
  formContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 20,
    padding: 30,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#003366',
    textAlign: 'center',
    marginBottom: 30,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#003366',
    marginBottom: 8,
  },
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
  inputError: {
    borderColor: '#dc3545',
    backgroundColor: '#fff5f5',
  },
  inputIcon: {
    marginRight: 12,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: '#495057',
    paddingVertical: 0,
  },
  eyeIcon: {
    padding: 5,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  errorText: {
    fontSize: 14,
    color: '#dc3545',
    marginLeft: 5,
  },
  forgotContainer: {
    alignItems: 'flex-end',
    marginBottom: 25,
  },
  forgotText: {
    fontSize: 14,
    color: '#007bff',
    textDecorationLine: 'underline',
  },
  loginButton: {
    backgroundColor: '#003366',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 25,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  loginButtonDisabled: {
    backgroundColor: '#6c757d',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  registerContainer: {
    alignItems: 'center',
  },
  registerQuestion: {
    fontSize: 16,
    color: '#6c757d',
    marginBottom: 5,
  },
  registerLink: {
    fontSize: 16,
    color: '#D4AF37',
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
});
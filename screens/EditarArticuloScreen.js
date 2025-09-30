import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Image, 
  Alert, 
  Dimensions,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';
import { API_URL } from '../config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export default function EditarArticuloScreen({ route, navigation }) {
  const { articulo } = route.params;
  const [form, setForm] = useState({
    titulo: articulo.titulo,
    descripcion: articulo.descripcion,
    precio: articulo.precio.toString(),
    categoria: articulo.categoria,
  });
  const [currentImage, setCurrentImage] = useState(
    articulo.imagen ? `${API_URL.replace('/index.php', '')}/uploads/${articulo.imagen}` : null
  );
  const [newImage, setNewImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    requestPermissions();
  }, []);

  const requestPermissions = async () => {
    const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
    const { status: libraryStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (cameraStatus !== 'granted' || libraryStatus !== 'granted') {
      Alert.alert(
        'Permisos necesarios',
        'Se necesitan permisos de cámara y galería para cambiar la imagen.'
      );
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!form.titulo.trim()) {
      newErrors.titulo = 'El título es obligatorio';
    }
    
    if (!form.descripcion.trim()) {
      newErrors.descripcion = 'La descripción es obligatoria';
    }
    
    if (!form.precio.trim()) {
      newErrors.precio = 'El precio es obligatorio';
    } else if (isNaN(parseFloat(form.precio)) || parseFloat(form.precio) <= 0) {
      newErrors.precio = 'El precio debe ser un número positivo';
    }
    
    if (!form.categoria.trim()) {
      newErrors.categoria = 'La categoría es obligatoria';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const pickImage = async () => {
    try {
      let result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'], // Cambio aquí
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setNewImage(result.assets[0]);
        setCurrentImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'No se pudo seleccionar la imagen');
    }
  };

  const takePhoto = async () => {
    try {
      let result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        setNewImage(result.assets[0]);
        setCurrentImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'No se pudo tomar la foto');
    }
  };

  const handleUpdateArticulo = async () => {
    if (!validateForm()) {
      Alert.alert('Error', 'Por favor corrige los errores en el formulario');
      return;
    }

    setLoading(true);

    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        Alert.alert('Error', 'No estás autenticado');
        navigation.navigate('Login');
        return;
      }

      let response;

      if (newImage) {
        // Enviar con FormData si hay nueva imagen
        const formData = new FormData();
        formData.append('titulo', form.titulo.trim());
        formData.append('descripcion', form.descripcion.trim());
        formData.append('precio', form.precio.toString());
        formData.append('categoria', form.categoria.trim());
        formData.append('_method', 'PUT');
        
        // Crear el objeto de imagen con el formato correcto
        const imageUri = newImage.uri;
        const filename = imageUri.split('/').pop();
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : `image/jpeg`;
        
        formData.append('imagen', {
          uri: Platform.OS === 'ios' ? imageUri.replace('file://', '') : imageUri,
          name: filename || `articulo_${Date.now()}.jpg`,
          type: type,
        });

        console.log('Actualizando con nueva imagen:', `${API_URL}/articulo?id=${articulo.id}`);
        console.log('FormData datos:', {
          titulo: form.titulo.trim(),
          descripcion: form.descripcion.trim(),
          precio: form.precio.toString(),
          categoria: form.categoria.trim(),
          imagen: `${filename} (${type})`
        });

        response = await axios.post(
          `${API_URL}/articulo?id=${articulo.id}`,
          formData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'multipart/form-data',
            },
            timeout: 30000,
          }
        );
      } else {
        // Enviar JSON si no hay nueva imagen
        const data = {
          titulo: form.titulo.trim(),
          descripcion: form.descripcion.trim(),
          precio: parseFloat(form.precio),
          categoria: form.categoria.trim(),
        };

        console.log('Actualizando sin nueva imagen:', `${API_URL}/articulo?id=${articulo.id}`);
        console.log('JSON datos:', data);

        response = await axios.put(
          `${API_URL}/articulo?id=${articulo.id}`,
          data,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            timeout: 15000,
          }
        );
      }

      console.log('Respuesta del servidor:', response.data);

      if (response.data.success) {
        Alert.alert(
          'Éxito',
          'Artículo actualizado correctamente',
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack()
            }
          ]
        );
      } else {
        Alert.alert('Error', response.data.error || 'Error al actualizar el artículo');
      }
    } catch (error) {
      console.error('Error al actualizar artículo:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      console.error('Error message:', error.message);
      
      let errorMessage = 'No se pudo actualizar el artículo';
      
      if (error.response) {
        const errorData = error.response.data;
        console.error('Detalles del error del servidor:', errorData);
        
        if (errorData?.error) {
          errorMessage = errorData.error;
        } else {
          errorMessage = `Error del servidor (${error.response.status})`;
        }
      } else if (error.code === 'ECONNABORTED') {
        errorMessage = 'Tiempo de espera agotado. La imagen puede ser muy grande.';
      } else if (error.message.includes('Network Error')) {
        errorMessage = 'Error de conexión. Verifica tu red.';
      }
      
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    Alert.alert(
      'Cancelar edición',
      '¿Estás seguro? Los cambios no guardados se perderán.',
      [
        { text: 'No', style: 'cancel' },
        { text: 'Sí, cancelar', onPress: () => navigation.goBack(), style: 'destructive' }
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <LinearGradient
        colors={['#003366', '#004080']}
        style={styles.header}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleCancel}
        >
          <FontAwesome5 name="arrow-left" size={20} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Editar Artículo</Text>
        <View style={{ width: 40 }} />
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Imagen */}
        <View style={styles.imageSection}>
          <Text style={styles.sectionTitle}>Imagen del artículo</Text>
          {currentImage ? (
            <View style={styles.imageContainer}>
              <Image source={{ uri: currentImage }} style={styles.image} />
              {newImage && (
                <View style={styles.newImageBadge}>
                  <FontAwesome5 name="check" size={12} color="#fff" />
                  <Text style={styles.newImageText}>Nueva</Text>
                </View>
              )}
            </View>
          ) : (
            <View style={styles.noImage}>
              <FontAwesome5 name="image" size={40} color="#6c757d" />
              <Text style={styles.noImageText}>Sin imagen</Text>
            </View>
          )}
          
          <View style={styles.imageButtons}>
            <TouchableOpacity
              style={styles.imageButton}
              onPress={pickImage}
              disabled={loading}
            >
              <FontAwesome5 name="photo-video" size={16} color="#fff" />
              <Text style={styles.imageButtonText}>Galería</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.imageButton}
              onPress={takePhoto}
              disabled={loading}
            >
              <FontAwesome5 name="camera" size={16} color="#fff" />
              <Text style={styles.imageButtonText}>Cámara</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Formulario */}
        <View style={styles.formSection}>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Título *</Text>
            <TextInput
              style={[styles.input, errors.titulo && styles.inputError]}
              placeholder="Título del artículo"
              value={form.titulo}
              onChangeText={(text) => {
                setForm({ ...form, titulo: text });
                if (errors.titulo) {
                  setErrors({ ...errors, titulo: null });
                }
              }}
              editable={!loading}
            />
            {errors.titulo && (
              <Text style={styles.errorText}>
                <FontAwesome5 name="exclamation-circle" size={12} /> {errors.titulo}
              </Text>
            )}
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Descripción *</Text>
            <TextInput
              style={[styles.input, styles.textArea, errors.descripcion && styles.inputError]}
              placeholder="Descripción detallada"
              value={form.descripcion}
              onChangeText={(text) => {
                setForm({ ...form, descripcion: text });
                if (errors.descripcion) {
                  setErrors({ ...errors, descripcion: null });
                }
              }}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              editable={!loading}
            />
            {errors.descripcion && (
              <Text style={styles.errorText}>
                <FontAwesome5 name="exclamation-circle" size={12} /> {errors.descripcion}
              </Text>
            )}
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Precio (Bs) *</Text>
            <TextInput
              style={[styles.input, errors.precio && styles.inputError]}
              placeholder="0.00"
              value={form.precio}
              onChangeText={(text) => {
                setForm({ ...form, precio: text });
                if (errors.precio) {
                  setErrors({ ...errors, precio: null });
                }
              }}
              keyboardType="decimal-pad"
              editable={!loading}
            />
            {errors.precio && (
              <Text style={styles.errorText}>
                <FontAwesome5 name="exclamation-circle" size={12} /> {errors.precio}
              </Text>
            )}
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Categoría *</Text>
            <View style={styles.categoryContainer}>
              {['otros', 'libros', 'gadgets'].map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryButton,
                    form.categoria === cat && styles.categoryButtonActive
                  ]}
                  onPress={() => setForm({ ...form, categoria: cat })}
                  disabled={loading}
                >
                  <FontAwesome5
                    name={cat === 'libros' ? 'book' : cat === 'gadgets' ? 'mobile-alt' : 'box'}
                    size={16}
                    color={form.categoria === cat ? '#fff' : '#003366'}
                  />
                  <Text
                    style={[
                      styles.categoryText,
                      form.categoria === cat && styles.categoryTextActive
                    ]}
                  >
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Botones de acción */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.saveButton, loading && styles.buttonDisabled]}
            onPress={handleUpdateArticulo}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <FontAwesome5 name="save" size={16} color="#fff" />
                <Text style={styles.saveButtonText}>Guardar Cambios</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={handleCancel}
            disabled={loading}
          >
            <FontAwesome5 name="times" size={16} color="#6c757d" />
            <Text style={styles.cancelButtonText}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 50 : 40,
    paddingBottom: 15,
    paddingHorizontal: 20,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  imageSection: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#003366',
    marginBottom: 15,
  },
  imageContainer: {
    position: 'relative',
    alignItems: 'center',
    marginBottom: 15,
  },
  image: {
    width: width - 40,
    height: 250,
    borderRadius: 15,
    resizeMode: 'cover',
  },
  noImage: {
    width: width - 40,
    height: 250,
    backgroundColor: '#e9ecef',
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#dee2e6',
    borderStyle: 'dashed',
    marginBottom: 15,
  },
  noImageText: {
    color: '#6c757d',
    fontSize: 16,
    marginTop: 10,
  },
  newImageBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#28a745',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  newImageText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 5,
  },
  imageButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  imageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#003366',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  imageButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  formSection: {
    marginBottom: 25,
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
  input: {
    borderWidth: 2,
    borderColor: '#e9ecef',
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
    color: '#495057',
    backgroundColor: '#fff',
  },
  inputError: {
    borderColor: '#dc3545',
    backgroundColor: '#fff5f5',
  },
  textArea: {
    height: 120,
    paddingTop: 15,
  },
  errorText: {
    color: '#dc3545',
    fontSize: 14,
    marginTop: 5,
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#e9ecef',
  },
  categoryButtonActive: {
    backgroundColor: '#003366',
    borderColor: '#003366',
  },
  categoryText: {
    color: '#003366',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  categoryTextActive: {
    color: '#fff',
  },
  actionButtons: {
    gap: 15,
  },
  saveButton: {
    backgroundColor: '#28a745',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 12,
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
  buttonDisabled: {
    backgroundColor: '#6c757d',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  cancelButton: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#6c757d',
  },
  cancelButtonText: {
    color: '#6c757d',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
});
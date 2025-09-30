import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';
import { API_URL } from '../config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FontAwesome5 } from '@expo/vector-icons';

export default function PublicarScreen({ navigation }) {
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [precio, setPrecio] = useState('');
  const [categoria, setCategoria] = useState('otros');
  const [imagen, setImagen] = useState(null);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso denegado', 'Necesitas habilitar el acceso a la galería en los ajustes.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8, // Reducir calidad para archivos más pequeños
      base64: false
    });

    console.log('Resultado ImagePicker:', result);
    if (!result.canceled && result.assets && result.assets[0]) {
      setImagen(result.assets[0].uri);
      console.log('Imagen seleccionada:', result.assets[0].uri);
    } else {
      console.log('Selección de imagen cancelada');
    }
  };

  const removeImage = () => {
    setImagen(null);
  };

  const validateInputs = () => {
    if (!titulo.trim()) {
      Alert.alert('Error', 'El título es obligatorio');
      return false;
    }
    if (!descripcion.trim()) {
      Alert.alert('Error', 'La descripción es obligatoria');
      return false;
    }
    if (!precio.trim()) {
      Alert.alert('Error', 'El precio es obligatorio');
      return false;
    }
    
    const precioNum = parseFloat(precio);
    if (isNaN(precioNum) || precioNum <= 0) {
      Alert.alert('Error', 'El precio debe ser un número positivo');
      return false;
    }

    return true;
  };

  const handlePublicar = async () => {
    if (!validateInputs()) {
      return;
    }

    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        Alert.alert('Error', 'No estás autenticado. Inicia sesión nuevamente.');
        navigation.navigate('Login');
        return;
      }

      console.log('Iniciando publicación...');
      console.log('¿Tiene imagen?', !!imagen);

      let response;

      if (imagen) {
        // Enviar con FormData si hay imagen
        const formData = new FormData();
        formData.append('titulo', titulo.trim());
        formData.append('descripcion', descripcion.trim());
        formData.append('precio', precio.toString());
        formData.append('categoria', categoria);
        
        // Agregar imagen
        formData.append('imagen', {
          uri: imagen,
          type: 'image/jpeg',
          name: `articulo_${Date.now()}.jpg`,
        });

        console.log('Enviando con FormData (con imagen)');
        response = await axios.post(`${API_URL}/articulo`, formData, {
          headers: { 
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${token}` 
          },
          timeout: 30000, // 30 segundos para imágenes
        });

      } else {
        // Enviar JSON si no hay imagen
        const articleData = {
          titulo: titulo.trim(),
          descripcion: descripcion.trim(),
          precio: parseFloat(precio),
          categoria: categoria
        };

        console.log('Enviando con JSON (sin imagen)');
        response = await axios.post(`${API_URL}/articulo`, articleData, {
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
          },
          timeout: 15000,
        });
      }

      console.log('Respuesta completa:', response.data);

      if (response.data.success) {
        Alert.alert(
          'Éxito', 
          imagen ? 'Artículo publicado con imagen correctamente' : 'Artículo publicado correctamente',
          [
            {
              text: 'OK',
              onPress: () => {
                // Limpiar el formulario
                setTitulo('');
                setDescripcion('');
                setPrecio('');
                setCategoria('otros');
                setImagen(null);
                
                // Navegar de vuelta o a la lista de artículos
                // navigation.goBack();
                // Ir directo a Explorar y forzar refresh
                navigation.navigate('Explorar', { refresh: true });
              }
            }
          ]
        );
      } else {
        Alert.alert('Error', response.data.error || 'Error desconocido al publicar');
      }
    } catch (error) {
      console.error('Error completo:', error);
      console.error('Respuesta del servidor:', error.response?.data);
      console.error('Status:', error.response?.status);
      
      let errorMessage = 'Error al publicar el artículo';
      
      if (error.response?.status === 401) {
        errorMessage = 'Tu sesión ha expirado. Inicia sesión nuevamente.';
        navigation.navigate('Login');
      } else if (error.response?.status === 400) {
        errorMessage = error.response.data?.error || 'Datos inválidos';
      } else if (error.response?.status === 413) {
        errorMessage = 'La imagen es demasiado grande. Máximo 5MB.';
      } else if (error.response?.status >= 500) {
        errorMessage = 'Error del servidor. Intenta más tarde.';
      } else if (error.code === 'ECONNABORTED') {
        errorMessage = 'Tiempo agotado. La imagen puede ser muy grande.';
      } else if (error.message.includes('Network Error')) {
        errorMessage = 'Error de conexión. Verifica tu red.';
      }
      
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const categorias = [
    { id: 'otros', label: 'Otros', icon: 'box' },
    { id: 'libros', label: 'Libros', icon: 'book' },
    { id: 'gadgets', label: 'Gadgets', icon: 'mobile-alt' }
  ];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Publicar Artículo</Text>
        <Text style={styles.subtitle}>Comparte tus productos con la comunidad UPDS</Text>
      </View>
      
      <View style={styles.form}>
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Título *</Text>
          <TextInput 
            style={styles.input} 
            placeholder="Ej: Libro de Cálculo Diferencial" 
            value={titulo} 
            onChangeText={setTitulo}
            maxLength={100}
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Descripción *</Text>
          <TextInput 
            style={[styles.input, styles.textArea]} 
            placeholder="Describe tu artículo, estado, características, etc." 
            value={descripcion} 
            onChangeText={setDescripcion}
            multiline 
            numberOfLines={4}
            maxLength={500}
            textAlignVertical="top"
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Precio (Bs) *</Text>
          <TextInput 
            style={styles.input} 
            placeholder="0.00" 
            value={precio} 
            onChangeText={setPrecio}
            keyboardType="decimal-pad"
            maxLength={10}
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Categoría</Text>
          <View style={styles.categoryContainer}>
            {categorias.map((cat) => (
              <TouchableOpacity 
                key={cat.id}
                style={[
                  styles.categoryButton, 
                  categoria === cat.id && styles.categoryButtonActive
                ]} 
                onPress={() => setCategoria(cat.id)}
              >
                <FontAwesome5 
                  name={cat.icon} 
                  size={18} 
                  color={categoria === cat.id ? '#fff' : '#003366'} 
                />
                <Text style={[
                  styles.categoryText,
                  categoria === cat.id && styles.categoryTextActive
                ]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Imagen (opcional)</Text>
          <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
            <FontAwesome5 name="camera" size={24} color="#fff" />
            <Text style={styles.imageButtonText}>
              {imagen ? 'Cambiar Imagen' : 'Seleccionar Imagen'}
            </Text>
          </TouchableOpacity>
          
          {imagen && (
            <View style={styles.imagePreviewContainer}>
              <Image source={{ uri: imagen }} style={styles.previewImage} />
              <TouchableOpacity style={styles.removeImageButton} onPress={removeImage}>
                <FontAwesome5 name="times" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          )}
          
          <Text style={styles.imageNote}>
            {imagen ? '✅ Imagen lista para subir (máx. 5MB)' : 'Las imágenes ayudan a vender más rápido'}
          </Text>
        </View>

        <TouchableOpacity 
          style={[styles.publicarButton, loading && styles.publicarButtonDisabled]} 
          onPress={handlePublicar} 
          disabled={loading}
        >
          {loading ? (
            <>
              <FontAwesome5 name="spinner" size={18} color="#fff" />
              <Text style={styles.publicarText}>
                {imagen ? 'Subiendo imagen...' : 'Publicando...'}
              </Text>
            </>
          ) : (
            <>
              <FontAwesome5 name="plus-circle" size={18} color="#fff" />
              <Text style={styles.publicarText}>Publicar Artículo</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flexGrow: 1, 
    backgroundColor: '#f8f9fa' 
  },
  header: {
    backgroundColor: '#003366',
    padding: 20,
    paddingTop: 40,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  title: { 
    fontSize: 28, 
    fontWeight: 'bold', 
    color: '#fff', 
    textAlign: 'center',
    marginBottom: 5
  },
  subtitle: {
    fontSize: 16,
    color: '#D4AF37',
    textAlign: 'center',
    opacity: 0.9
  },
  form: {
    padding: 20
  },
  inputContainer: {
    marginBottom: 20
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#003366',
    marginBottom: 8
  },
  input: { 
    height: 50, 
    borderColor: '#D4AF37', 
    borderWidth: 2, 
    borderRadius: 12, 
    paddingHorizontal: 15,
    paddingVertical: 12,
    backgroundColor: '#fff',
    fontSize: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2
  },
  textArea: { 
    height: 120, 
    textAlignVertical: 'top',
    paddingTop: 12
  },
  categoryContainer: { 
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10
  },
  categoryButton: { 
    backgroundColor: '#f8f9fa', 
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12, 
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#D4AF37',
    minWidth: 100
  },
  categoryButtonActive: { 
    backgroundColor: '#D4AF37' 
  },
  categoryText: { 
    color: '#003366', 
    fontWeight: '600', 
    marginLeft: 8,
    fontSize: 14
  },
  categoryTextActive: {
    color: '#fff'
  },
  imageButton: { 
    backgroundColor: '#D4AF37', 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    paddingVertical: 15,
    paddingHorizontal: 20, 
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3
  },
  imageButtonText: { 
    color: '#fff', 
    fontSize: 16, 
    fontWeight: 'bold', 
    marginLeft: 10 
  },
  imagePreviewContainer: {
    position: 'relative',
    alignItems: 'center',
    marginTop: 15
  },
  previewImage: { 
    width: 200, 
    height: 150, 
    borderRadius: 12,
    resizeMode: 'cover'
  },
  removeImageButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#dc3545',
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center'
  },
  imageNote: {
    fontSize: 12,
    color: '#6c757d',
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 10
  },
  publicarButton: { 
    backgroundColor: '#003366', 
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5
  },
  publicarButtonDisabled: {
    backgroundColor: '#6c757d'
  },
  publicarText: { 
    color: '#fff', 
    fontSize: 18, 
    fontWeight: 'bold',
    marginLeft: 10
  },
});
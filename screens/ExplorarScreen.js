import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, Image, TouchableOpacity, Dimensions, Modal, TouchableWithoutFeedback, Alert, RefreshControl } from 'react-native';
import axios from 'axios';
import { API_URL } from '../config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NavBar from '../components/NavBar';
import { LinearGradient } from 'expo-linear-gradient';
import PerfilScreen from './PerfilScreen';
import DetalleArticulo from './DetalleArticulo';
import { FontAwesome5 } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

export default function ExplorarScreen({ navigation }) {
  const [articulos, setArticulos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [pagination, setPagination] = useState({});
  const [currentUserId, setCurrentUserId] = useState(null);
  const [isProfileModalVisible, setIsProfileModalVisible] = useState(false);
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
  const [selectedArticulo, setSelectedArticulo] = useState(null);

  const decodeJWT = (token) => {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      const decoded = JSON.parse(jsonPayload);
      console.log('Token decodificado:', decoded);
      return decoded;
    } catch (e) {
      console.error('Error decodificando JWT:', e);
      return null;
    }
  };

  const loadCurrentUser = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      console.log('Token en AsyncStorage:', token ? 'Encontrado' : 'No encontrado');
      if (token) {
        const decoded = decodeJWT(token);
        if (decoded) {
          const userId = decoded.user_id || decoded.id || null;
          setCurrentUserId(userId);
          console.log('Usuario actual ID:', userId);
        } else {
          console.error('No se pudo decodificar el token');
        }
      } else {
        console.log('No hay token en AsyncStorage');
      }
    } catch (error) {
      console.error('Error al cargar usuario actual:', error);
    }
  };

  const handleOpenProfile = () => {
    setIsProfileModalVisible(true);
  };

  const handleCloseProfile = () => {
    setIsProfileModalVisible(false);
  };

  const handleOpenDetail = (articulo) => {
    setSelectedArticulo(articulo);
    setIsDetailModalVisible(true);
  };

  const handleCloseDetail = () => {
    setIsDetailModalVisible(false);
    setSelectedArticulo(null);
  };

  const handleDeleteArticulo = (id) => {
    Alert.alert(
      'Confirmar eliminación',
      '¿Estás seguro de que quieres eliminar este artículo?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('token');
              if (!token) {
                Alert.alert('Error', 'No estás autenticado');
                return;
              }

              const response = await axios.delete(`${API_URL}/articulo?id=${id}`, {
                headers: { Authorization: `Bearer ${token}` },
              });

              if (response.data.success) {
                Alert.alert('Éxito', 'Artículo eliminado correctamente');
                fetchArticulos(false);
              } else {
                Alert.alert('Error', response.data.error || 'No tienes permisos para eliminar este artículo');
              }
            } catch (error) {
              console.error('Error al eliminar artículo:', error);
              Alert.alert('Error', error.response?.data?.error || 'No se pudo eliminar el artículo');
            }
          },
        },
      ]
    );
  };

  const fetchArticulos = async (showLoading = true) => {
    try {
      if (showLoading) {
        setLoading(true);
      }

      console.log('Solicitando a:', `${API_URL}/articulo`);
      
      const response = await axios.get(`${API_URL}/articulo`, {
        timeout: 10000,
        params: {
          page: 1,
          limit: 20
        }
      });

      console.log('Respuesta completa de Explorar:', response.data);
      
      if (response.data.success) {
        setArticulos(response.data.data || []);
        setPagination(response.data.pagination || {});
        console.log('Artículos cargados:', response.data.data?.length || 0);
      } else {
        Alert.alert('Error', response.data.error || 'Error al cargar artículos');
      }
    } catch (error) {
      console.error('Error en Explorar:', error.message);
      console.error('Detalles del error:', error.response?.data || 'Sin respuesta del servidor');
      
      if (error.response?.status === 404) {
        Alert.alert('Error', 'Servicio no encontrado. Verifica la URL del API.');
      } else if (error.response?.status >= 500) {
        Alert.alert('Error', 'Error del servidor. Intenta más tarde.');
      } else if (error.code === 'ECONNABORTED') {
        Alert.alert('Error', 'Tiempo agotado. Verifica tu conexión.');
      } else {
        Alert.alert('Error', 'No se pudieron cargar los artículos');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    console.log('Ejecutando useEffect para cargar usuario y artículos');
    loadCurrentUser();
    fetchArticulos();

    // Agregar listener para recargar cuando la pantalla se enfoca
    const unsubscribe = navigation.addListener('focus', () => {
      console.log('ExplorarScreen enfocado, recargando artículos');
      fetchArticulos(false);
    });

    return unsubscribe;
  }, [navigation]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchArticulos(false);
  };

  const renderArticulo = ({ item }) => {
    console.log('Renderizando artículo:', item.id, 'Usuario ID:', item.usuario_id, 'Usuario actual:', currentUserId);
    return (
      <TouchableOpacity 
        style={styles.card} 
        onPress={() => handleOpenDetail(item)}
      >
        {item.imagen ? (
          <Image 
            source={{ uri: `${API_URL.replace('/index.php', '')}/uploads/${item.imagen}` }} 
            style={styles.image}
            onError={(error) => {
              console.log('Error cargando imagen:', item.imagen);
            }}
          />
        ) : (
          <View style={styles.noImage}>
            <FontAwesome5 name="image" size={40} color="#6c757d" />
            <Text style={styles.noImageText}>Sin imagen</Text>
          </View>
        )}
        <View style={styles.info}>
          <Text style={styles.titulo} numberOfLines={2}>{item.titulo}</Text>
          <Text style={styles.descripcion} numberOfLines={3}>{item.descripcion}</Text>
          <View style={styles.categoriaContainer}>
            <FontAwesome5 
              name={item.categoria === 'libros' ? 'book' : item.categoria === 'gadgets' ? 'mobile-alt' : 'box'} 
              size={14} 
              color="#007bff" 
            />
            <Text style={styles.categoria}>{item.categoria.charAt(0).toUpperCase() + item.categoria.slice(1)}</Text>
          </View>
          <Text style={styles.precio}>Bs {parseFloat(item.precio).toFixed(2)}</Text>
          {item.vendedor && (
            <View style={styles.vendedorContainer}>
              <FontAwesome5 name="user" size={12} color="#495057" />
              <Text style={styles.vendedor}>{item.vendedor.nombre}</Text>
            </View>
          )}
          <View style={styles.fechaContainer}>
            <FontAwesome5 name="calendar-alt" size={12} color="#6c757d" />
            <Text style={styles.fecha}>
              {new Date(item.created_at).toLocaleDateString('es-ES', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
              })}
            </Text>
          </View>
        </View>
        
        {item.imagen && (
          <View style={styles.imageIndicator}>
            <FontAwesome5 name="camera" size={12} color="#fff" />
          </View>
        )}

        <View style={styles.buttonContainer}>
          {currentUserId && currentUserId === item.usuario_id && (
            <TouchableOpacity 
              style={styles.actionButton} 
              onPress={() => navigation.navigate('EditarArticulo', { articulo: item })}
            >
              <FontAwesome5 name="edit" size={14} color="#007bff" />
              <Text style={styles.actionText}>Editar</Text>
            </TouchableOpacity>
          )}
          
          <TouchableOpacity 
            style={styles.viewMoreButton} 
            onPress={() => handleOpenDetail(item)}
          >
            <FontAwesome5 name="eye" size={14} color="#003366" />
            <Text style={styles.viewMoreText}>Ver más</Text>
          </TouchableOpacity>

          {currentUserId && currentUserId === item.usuario_id && (
            <TouchableOpacity 
              style={styles.actionButton} 
              onPress={() => handleDeleteArticulo(item.id)}
            >
              <FontAwesome5 name="trash" size={14} color="#dc3545" />
              <Text style={styles.actionText}>Eliminar</Text>
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <FontAwesome5 name="spinner" size={40} color="#003366" />
        <Text style={styles.loadingText}>Cargando artículos...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Explorar Artículos</Text>
        {pagination.total && (
          <Text style={styles.headerSubtitle}>
            {pagination.total} artículos disponibles
          </Text>
        )}
      </View>
      
      <FlatList
        data={articulos}
        renderItem={renderArticulo}
        keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            colors={['#003366', '#D4AF37']}
            tintColor="#003366"
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <FontAwesome5 name="box-open" size={60} color="#6c757d" />
            <Text style={styles.empty}>No hay artículos disponibles</Text>
            <Text style={styles.emptySubtitle}>¡Sé el primero en publicar algo!</Text>
            <TouchableOpacity style={styles.refreshButton} onPress={() => fetchArticulos()}>
              <FontAwesome5 name="refresh" size={16} color="#fff" />
              <Text style={styles.refreshButtonText}>Recargar</Text>
            </TouchableOpacity>
          </View>
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={articulos.length === 0 ? styles.emptyList : { paddingBottom: 100 }}
      />

      <NavBar 
        navigation={navigation} 
        handleOpenProfile={handleOpenProfile}
      />

      <Modal
        animationType="slide"
        transparent={true}
        visible={isProfileModalVisible}
        onRequestClose={handleCloseProfile}
      >
        <TouchableWithoutFeedback onPress={handleCloseProfile}>
          <LinearGradient
            colors={['rgba(0, 0, 0, 0.3)', 'rgba(0, 0, 0, 0.8)']}
            style={styles.modalOverlay}
          >
            <TouchableWithoutFeedback>
              <View style={styles.modalContent}>
                <PerfilScreen onCloseModal={handleCloseProfile} />
                <TouchableOpacity style={styles.closeButton} onPress={handleCloseProfile}>
                  <Text style={styles.closeButtonText}>Cerrar</Text>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </LinearGradient>
        </TouchableWithoutFeedback>
      </Modal>

      <Modal
        animationType="slide"
        transparent={false}
        visible={isDetailModalVisible}
        onRequestClose={handleCloseDetail}
      >
        <View style={styles.detailModalContainer}>
          {selectedArticulo && (
            <DetalleArticulo 
              articulo={selectedArticulo} 
              onClose={handleCloseDetail}
              isModal={true}
            />
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f8f9fa'
  },
  header: {
    padding: 20,
    backgroundColor: '#003366',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#D4AF37',
    textAlign: 'center',
    marginTop: 5,
  },
  card: { 
    backgroundColor: '#fff', 
    borderRadius: 15, 
    margin: 10,
    padding: 15, 
    shadowColor: '#000', 
    shadowOpacity: 0.1, 
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8, 
    elevation: 5,
    position: 'relative'
  },
  image: { 
    width: '100%', 
    height: 200, 
    borderRadius: 10, 
    marginBottom: 15,
    resizeMode: 'cover'
  },
  noImage: { 
    width: '100%', 
    height: 200, 
    backgroundColor: '#e9ecef', 
    borderRadius: 10, 
    marginBottom: 15, 
    alignItems: 'center', 
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#dee2e6',
    borderStyle: 'dashed'
  },
  noImageText: { 
    color: '#6c757d',
    fontSize: 16,
    fontWeight: '500',
    marginTop: 8
  },
  info: { 
    alignItems: 'flex-start',
    marginBottom: 15
  },
  titulo: { 
    fontSize: 20, 
    fontWeight: 'bold', 
    color: '#003366',
    marginBottom: 8,
    lineHeight: 24
  },
  descripcion: { 
    fontSize: 15, 
    color: '#6c757d', 
    marginBottom: 12,
    lineHeight: 20
  },
  categoriaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e7f3ff',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 15,
    marginBottom: 10,
  },
  categoria: { 
    fontSize: 14, 
    color: '#007bff',
    marginLeft: 6,
    fontWeight: '600'
  },
  precio: { 
    fontSize: 22, 
    fontWeight: 'bold', 
    color: '#D4AF37',
    marginBottom: 8
  },
  vendedorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  vendedor: {
    fontSize: 14,
    color: '#495057',
    fontStyle: 'italic',
    marginLeft: 6
  },
  fechaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fecha: {
    fontSize: 12,
    color: '#6c757d',
    marginLeft: 6
  },
  imageIndicator: {
    position: 'absolute',
    top: 25,
    right: 25,
    backgroundColor: '#D4AF37',
    borderRadius: 12,
    padding: 6,
  },
  viewMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#003366',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 20,
  },
  viewMoreText: {
    color: '#003366',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    gap: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#003366',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 20,
  },
  actionText: {
    color: '#003366',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  loading: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    backgroundColor: '#f8f9fa'
  },
  loadingText: {
    fontSize: 18,
    color: '#003366',
    marginTop: 15,
    fontWeight: '500'
  },
  emptyList: {
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40
  },
  empty: { 
    textAlign: 'center', 
    color: '#6c757d',
    fontSize: 20,
    fontWeight: '600',
    marginTop: 20,
    marginBottom: 8
  },
  emptySubtitle: {
    textAlign: 'center',
    color: '#6c757d',
    fontSize: 16,
    marginBottom: 30
  },
  refreshButton: {
    backgroundColor: '#003366',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25
  },
  refreshButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8
  },
  errorText: { 
    textAlign: 'center', 
    color: 'red', 
    marginVertical: 10 
  },
  navBar: { 
    flexDirection: 'row', 
    justifyContent: 'space-around', 
    paddingVertical: 10, 
    backgroundColor: '#003366', 
    position: 'absolute', 
    bottom: 0, 
    left: 0, 
    right: 0, 
    borderTopLeftRadius: 20, 
    borderTopRightRadius: 20, 
    shadowColor: '#000', 
    shadowOpacity: 0.2, 
    shadowRadius: 5, 
    elevation: 5 
  },
  navItem: { 
    alignItems: 'center', 
    padding: 5 
  },
  navText: { 
    color: '#FFFFFF', 
    fontSize: 10, 
    fontWeight: 'bold', 
    marginTop: 2 
  },
  modalOverlay: { 
    flex: 1, 
    justifyContent: 'flex-end' 
  },
  modalContent: { 
    backgroundColor: 'rgba(0, 51, 102, 0.95)', 
    padding: 20, 
    borderTopLeftRadius: 20, 
    borderTopRightRadius: 20, 
    maxHeight: height * 0.7, 
    flex: 1, 
    alignItems: 'center' 
  },
  closeButton: { 
    backgroundColor: '#D4AF37', 
    padding: 10, 
    borderRadius: 10, 
    alignItems: 'center', 
    marginTop: 20, 
    width: '100%' 
  },
  closeButtonText: { 
    color: '#FFFFFF', 
    fontSize: 16, 
    fontWeight: 'bold' 
  },
  detailModalContainer: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
});
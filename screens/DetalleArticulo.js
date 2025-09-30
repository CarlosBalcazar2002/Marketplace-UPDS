import React, { useState } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  Image, 
  StyleSheet, 
  TouchableOpacity, 
  Alert,
  Linking,
  Dimensions,
  Modal
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { API_URL } from '../config';


const { width } = Dimensions.get('window');

export default function DetalleArticulo({ articulo, onClose, isModal = false }) {
  const [imageModalVisible, setImageModalVisible] = useState(false);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getCategoryIcon = (category) => {
    switch(category) {
      case 'libros': return 'book';
      case 'gadgets': return 'mobile-alt';
      default: return 'box';
    }
  };

  const handleContactSeller = () => {
    if (articulo.vendedor?.email) {
      Alert.alert(
        'Contactar Vendedor',
        `¿Cómo deseas contactar a ${articulo.vendedor.nombre}?`,
        [
          {
            text: 'Cancelar',
            style: 'cancel'
          },
          {
            text: 'Email',
            onPress: () => {
              const subject = `Interesado en: ${articulo.titulo}`;
              const body = `Hola ${articulo.vendedor.nombre},\n\nEstoy interesado en tu artículo "${articulo.titulo}" publicado en UPDS Marketplace.\n\n¿Podrías darme más información?\n\nGracias.`;
              const emailUrl = `mailto:${articulo.vendedor.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
              
              Linking.openURL(emailUrl).catch((err) => {
                Alert.alert('Error', 'No se pudo abrir el cliente de email');
              });
            }
          },
          {
  text: 'WhatsApp',
  onPress: async () => {
    const whatsappNumber = '+59176096585'; // Reemplaza con tu número de WhatsApp, incluyendo el código de país (ej. +591 para Bolivia)
    const message = encodeURIComponent('¡Hola! Estoy interesado en tu producto.');
    const whatsappURL = `https://wa.me/${whatsappNumber}?text=${message}`;

    try {
      const supported = await Linking.canOpenURL(whatsappURL);
      if (supported) {
        await Linking.openURL(whatsappURL);
      } else {
        Alert.alert('Error', 'No se puede abrir WhatsApp. Asegúrate de que la aplicación esté instalada.');
      }
    } catch (error) {
      Alert.alert('Error', 'Ocurrió un error al intentar abrir WhatsApp.');
    }
  }
}
        ]
      );
    } else {
      Alert.alert('Error', 'No se encontró información de contacto del vendedor');
    }
  };

  const handleShareArticle = () => {
    Alert.alert('Compartir', 'Funcionalidad de compartir próximamente');
  };

  const handleReportArticle = () => {
    Alert.alert(
      'Reportar Artículo',
      '¿Por qué deseas reportar este artículo?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Contenido inapropiado', onPress: () => submitReport('inappropriate') },
        { text: 'Información falsa', onPress: () => submitReport('false_info') },
        { text: 'Precio sospechoso', onPress: () => submitReport('suspicious_price') },
        { text: 'Otro', onPress: () => submitReport('other') }
      ]
    );
  };

  const submitReport = (reason) => {
    Alert.alert('Reportado', 'Gracias por tu reporte. Lo revisaremos pronto.');
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header con imagen */}
      <View style={styles.imageContainer}>
        {articulo.imagen ? (
          <TouchableOpacity onPress={() => setImageModalVisible(true)}>
            <Image 
              source={{ uri: `${API_URL.replace('/index.php', '')}/uploads/${articulo.imagen}` }}
              style={styles.mainImage}
              resizeMode="cover"
            />
            <View style={styles.zoomIndicator}>
              <FontAwesome5 name="search-plus" size={16} color="#fff" />
            </View>
          </TouchableOpacity>
        ) : (
          <View style={styles.noImageLarge}>
            <FontAwesome5 name="image" size={60} color="#6c757d" />
            <Text style={styles.noImageText}>Sin imagen</Text>
          </View>
        )}
        
        {/* Botones de acción superior */}
        <View style={styles.topActions}>
          {isModal && (
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <FontAwesome5 name="times" size={20} color="#fff" />
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.shareButton} onPress={handleShareArticle}>
            <FontAwesome5 name="share-alt" size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Información del artículo */}
      <View style={styles.infoContainer}>
        {/* Precio destacado */}
        <View style={styles.priceContainer}>
          <Text style={styles.price}>Bs {parseFloat(articulo.precio).toFixed(2)}</Text>
          <View style={styles.categoryBadge}>
            <FontAwesome5 
              name={getCategoryIcon(articulo.categoria)} 
              size={16} 
              color="#007bff" 
            />
            <Text style={styles.categoryText}>
              {articulo.categoria.charAt(0).toUpperCase() + articulo.categoria.slice(1)}
            </Text>
          </View>
        </View>

        {/* Título */}
        <Text style={styles.title}>{articulo.titulo}</Text>

        {/* Descripción */}
        <View style={styles.descriptionContainer}>
          <Text style={styles.sectionTitle}>Descripción</Text>
          <Text style={styles.description}>{articulo.descripcion}</Text>
        </View>

        {/* Información del vendedor */}
        {articulo.vendedor && (
          <View style={styles.sellerContainer}>
            <Text style={styles.sectionTitle}>Vendedor</Text>
            <View style={styles.sellerInfo}>
              <View style={styles.sellerAvatar}>
                <FontAwesome5 name="user" size={24} color="#003366" />
              </View>
              <View style={styles.sellerDetails}>
                <Text style={styles.sellerName}>{articulo.vendedor.nombre}</Text>
                <Text style={styles.sellerEmail}>{articulo.vendedor.email}</Text>
              </View>
              <TouchableOpacity 
                style={styles.contactButton}
                onPress={handleContactSeller}
              >
                <FontAwesome5 name="envelope" size={16} color="#fff" />
                <Text style={styles.contactButtonText}>Contactar</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Información adicional */}
        <View style={styles.additionalInfo}>
          <View style={styles.infoRow}>
            <FontAwesome5 name="calendar-alt" size={16} color="#6c757d" />
            <Text style={styles.infoText}>Publicado: {formatDate(articulo.created_at)}</Text>
          </View>
          
          {/* <View style={styles.infoRow}>
            <FontAwesome5 name="hashtag" size={16} color="#6c757d" />
            <Text style={styles.infoText}>ID: {articulo.id}</Text>
          </View> */}

          {articulo.promocion_id && (
            <View style={styles.infoRow}>
              <FontAwesome5 name="star" size={16} color="#D4AF37" />
              <Text style={styles.promoText}>Artículo promocionado</Text>
            </View>
          )}
        </View>

        {/* Acciones principales */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity 
            style={styles.primaryButton}
            onPress={handleContactSeller}
          >
            <FontAwesome5 name="comments" size={18} color="#fff" />
            <Text style={styles.primaryButtonText}>Contactar Vendedor</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.secondaryButton}
            onPress={handleReportArticle}
          >
            <FontAwesome5 name="flag" size={16} color="#dc3545" />
            <Text style={styles.secondaryButtonText}>Reportar</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Modal para imagen ampliada */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={imageModalVisible}
        onRequestClose={() => setImageModalVisible(false)}
      >
        <View style={styles.imageModalContainer}>
          <TouchableOpacity 
            style={styles.imageModalOverlay}
            onPress={() => setImageModalVisible(false)}
          >
            <Image 
              source={{ uri: `${API_URL.replace('/index.php', '')}/uploads/${articulo.imagen}` }}
              style={styles.fullScreenImage}
              resizeMode="contain"
            />
            <TouchableOpacity 
              style={styles.imageModalClose}
              onPress={() => setImageModalVisible(false)}
            >
              <FontAwesome5 name="times" size={24} color="#fff" />
            </TouchableOpacity>
          </TouchableOpacity>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  imageContainer: {
    position: 'relative',
    height: 300,
  },
  mainImage: {
    width: '100%',
    height: '100%',
  },
  noImageLarge: {
    width: '100%',
    height: '100%',
    backgroundColor: '#e9ecef',
    alignItems: 'center',
    justifyContent: 'center',
  },
  noImageText: {
    color: '#6c757d',
    fontSize: 18,
    marginTop: 10,
  },
  zoomIndicator: {
    position: 'absolute',
    bottom: 15,
    right: 15,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 20,
    padding: 8,
  },
  topActions: {
    position: 'absolute',
    top: 15,
    right: 15,
    flexDirection: 'row',
    gap: 10,
  },
  closeButton: {
    backgroundColor: 'rgba(220, 53, 69, 0.8)',
    borderRadius: 20,
    padding: 8,
  },
  shareButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 20,
    padding: 8,
  },
  infoContainer: {
    padding: 20,
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  price: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#D4AF37',
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e7f3ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  categoryText: {
    fontSize: 14,
    color: '#007bff',
    marginLeft: 6,
    fontWeight: '600',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#003366',
    marginBottom: 20,
    lineHeight: 30,
  },
  descriptionContainer: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#003366',
    marginBottom: 10,
  },
  description: {
    fontSize: 16,
    color: '#495057',
    lineHeight: 24,
  },
  sellerContainer: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sellerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sellerAvatar: {
    width: 50,
    height: 50,
    backgroundColor: '#e9ecef',
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  sellerDetails: {
    flex: 1,
  },
  sellerName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#003366',
    marginBottom: 4,
  },
  sellerEmail: {
    fontSize: 14,
    color: '#6c757d',
  },
  contactButton: {
    backgroundColor: '#D4AF37',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  contactButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 6,
  },
  additionalInfo: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    marginBottom: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#6c757d',
    marginLeft: 10,
  },
  promoText: {
    fontSize: 14,
    color: '#D4AF37',
    marginLeft: 10,
    fontWeight: '600',
  },
  actionsContainer: {
    gap: 15,
    marginBottom: 30,
  },
  primaryButton: {
    backgroundColor: '#003366',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#dc3545',
    borderRadius: 12,
  },
  secondaryButtonText: {
    color: '#dc3545',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  // Modal de imagen
  imageModalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
  },
  imageModalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullScreenImage: {
    width: width,
    height: '80%',
  },
  imageModalClose: {
    position: 'absolute',
    top: 50,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 25,
    padding: 12,
  },
});
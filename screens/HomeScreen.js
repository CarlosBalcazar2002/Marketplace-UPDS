import React, { useEffect, useState, useRef } from 'react';
import { 
  View, 
  Text, 
  Image, 
  TouchableOpacity, 
  StyleSheet, 
  Animated, 
  Dimensions, 
  ScrollView, 
  FlatList, 
  Modal, 
  TouchableWithoutFeedback,
  Platform 
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Linking } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import PerfilScreen from './PerfilScreen';
import NavBar from '../components/NavBar';

const { width, height } = Dimensions.get('window');

const HomeScreen = () => {
  const navigation = useNavigation();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isProfileModalVisible, setIsProfileModalVisible] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const carouselRef = useRef(null);

  const handleOpenProfile = () => {
    setIsProfileModalVisible(true);
  };

  const handleCloseProfile = () => {
    setIsProfileModalVisible(false);
  };
  

  const carouselItems = [
    { id: '1', image: require('../assets/bannerweb.jpeg') },
    { id: '2', image: require('../assets/banner.png') },
    { id: '3', image: require('../assets/bannerssss.jpg') },
  ];

  useEffect(() => {
    // Animación de entrada
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1200,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    // Auto-scroll del carrusel con espaciado correcto
    if (carouselItems.length > 1) {
      const interval = setInterval(() => {
        setCurrentIndex(prevIndex => {
          const nextIndex = (prevIndex + 1) % carouselItems.length;
          
          if (carouselRef.current) {
            try {
              carouselRef.current.scrollToIndex({
                index: nextIndex,
                animated: true,
              });
            } catch (error) {
              console.log('Scroll error:', error);
            }
          }
          
          return nextIndex;
        });
      }, 4000);

      return () => clearInterval(interval);
    }
  }, [carouselItems.length]);

  const handleScroll = (event) => {
    const scrollPosition = event.nativeEvent.contentOffset.x;
    const itemWidth = width - 40; // Ancho del item + márgenes
    const index = Math.round(scrollPosition / itemWidth);
    if (index >= 0 && index < carouselItems.length) {
      setCurrentIndex(index);
    }
  };

  const renderCarouselItem = ({ item, index }) => {
    if (!item.image) return null;
    
    return (
      <View style={styles.carouselItem}>
        <Image 
          source={item.image} 
          style={styles.carouselImage}
          onError={() => console.log(`Error loading image ${index + 1}`)}
          resizeMode="cover"
        />
      </View>
    );
  };

  const renderDots = () => (
    <View style={styles.dotsContainer}>
      {carouselItems.map((_, index) => (
        <TouchableOpacity
          key={index}
          style={[
            styles.dot,
            currentIndex === index && styles.activeDot
          ]}
          onPress={() => {
            setCurrentIndex(index);
            if (carouselRef.current) {
              carouselRef.current.scrollToIndex({ 
                index, 
                animated: true 
              });
            }
          }}
        />
      ))}
    </View>
  );

  const handleLibrosPress = async () => {
    try {
      await Linking.openURL('https://biblioteca.upds.edu.bo/biblioteca/');
    } catch (error) {
      console.log('Error opening library link:', error);
    }
  };

  const handleGadgetsPress = async () => {
    try {
      await Linking.openURL('https://sites.google.com/view/comunicacion-upds/tarjeta-miembro-upds');
    } catch (error) {
      console.log('Error opening gadgets link:', error);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        bounces={Platform.OS === 'ios'}
      >
        {/* Header Section */}
        <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
          <Image
            source={require('../assets/upds-logo-social-preview.png')}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.title}>Bienvenido a UPDS Marketplace</Text>
          <Text style={styles.subtitle}>
            Descubre, compra y vende con la comunidad UPDS. Tu espacio académico y emprendedor.
          </Text>

          {/* Carrusel con espaciado corregido */}
          <View style={styles.carouselContainer}>
            <FlatList
              ref={carouselRef}
              data={carouselItems}
              renderItem={renderCarouselItem}
              keyExtractor={(item) => item.id}
              horizontal={true}
              pagingEnabled={false}
              showsHorizontalScrollIndicator={false}
              snapToInterval={width - 40} // Ancho del item + márgenes
              snapToAlignment="start"
              decelerationRate="fast"
              onScroll={handleScroll}
              scrollEventThrottle={16}
              style={styles.carousel}
              contentContainerStyle={styles.carouselContent}
              getItemLayout={(data, index) => ({
                length: width - 40,
                offset: (width - 40) * index,
                index,
              })}
              onScrollToIndexFailed={(info) => {
                setTimeout(() => {
                  if (carouselRef.current && info.index < carouselItems.length) {
                    carouselRef.current.scrollToIndex({ 
                      index: info.index, 
                      animated: false 
                    });
                  }
                }, 100);
              }}
            />
            {carouselItems.length > 1 && renderDots()}
          </View>
          
          <TouchableOpacity 
            style={styles.ctaButton} 
            onPress={() => navigation.navigate('Explorar')}
            activeOpacity={0.8}
          >
            <FontAwesome5 name="search" size={20} color="#FFFFFF" />
            <Text style={styles.ctaText}>Explorar Ofertas</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Featured Section */}
        <View style={styles.featuredSection}>
          <Text style={styles.sectionTitle}>Destacado para Estudiantes UPDS</Text>
          
          <View style={styles.featureCard}>
            <View style={styles.featureImageContainer}>
              <Image
                source={require('../assets/libros.png')}
                style={styles.featureImage}
                resizeMode="cover"
              />
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Libros y Materiales Académicos</Text>
              <Text style={styles.featureDesc}>
                Encuentra recursos a precios accesibles para tus clases.
              </Text>
              <TouchableOpacity 
                style={styles.featureButton} 
                onPress={handleLibrosPress}
                activeOpacity={0.8}
              >
                <FontAwesome5 name="book" size={16} color="#FFFFFF" />
                <Text style={styles.featureButtonText}>Ver Biblioteca</Text>
              </TouchableOpacity>
            </View>
          </View>
          
          <View style={styles.featureCard}>
            <View style={styles.featureImageContainer}>
              <Image
                source={require('../assets/gadgets.png')}
                style={styles.featureImage}
                resizeMode="cover"
              />
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Gadgets y Tecnología</Text>
              <Text style={styles.featureDesc}>
                Accesorios modernos para tu día a día universitario.
              </Text>
              <TouchableOpacity 
                style={styles.featureButton} 
                onPress={handleGadgetsPress}
                activeOpacity={0.8}
              >
                <FontAwesome5 name="laptop" size={16} color="#FFFFFF" />
                <Text style={styles.featureButtonText}>Ver Beneficios</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Quick Actions Section */}
        <View style={styles.quickActionsSection}>
          <Text style={styles.sectionTitle}>Accesos Rápidos</Text>
          <View style={styles.quickActionsGrid}>
            <TouchableOpacity 
              style={styles.quickActionItem}
              onPress={() => navigation.navigate('Explorar')}
              activeOpacity={0.7}
            >
              <FontAwesome5 name="search" size={24} color="#003366" />
              <Text style={styles.quickActionText}>Explorar</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.quickActionItem}
              onPress={() => navigation.navigate('Publicar')}
              activeOpacity={0.7}
            >
              <FontAwesome5 name="plus-circle" size={24} color="#D4AF37" />
              <Text style={styles.quickActionText}>Publicar</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.quickActionItem}
              onPress={handleOpenProfile}
              activeOpacity={0.7}
            >
              <FontAwesome5 name="user" size={24} color="#28a745" />
              <Text style={styles.quickActionText}>Mi Perfil</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.quickActionItem}
              onPress={() => {/* Implementar AcercaDe */}}
              activeOpacity={0.7}
            >
              <FontAwesome5 name="info-circle" size={24} color="#17a2b8" />
              <Text style={styles.quickActionText}>Acerca de</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* NavBar */}
      <NavBar 
        navigation={navigation} 
        handleOpenProfile={handleOpenProfile}
      />

      {/* Modal de Perfil — estructura y estilos igual que en ExplorarScreen */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isProfileModalVisible}
        onRequestClose={handleCloseProfile}
      >
        {/* Al tocar fuera se cierra */}
        <TouchableWithoutFeedback onPress={handleCloseProfile}>
          <LinearGradient
            colors={['rgba(0, 0, 0, 0.3)', 'rgba(0, 0, 0, 0.8)']}
            style={styles.modalOverlay}
          >
            {/* Evita que el Touchable externo reciba toques dentro del modal */}
            <TouchableWithoutFeedback onPress={() => {}}>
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
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f8f9fa' 
  },
  scrollContainer: { 
    flexGrow: 1, 
    paddingBottom: Platform.OS === 'ios' ? 120 : 100
  },
  header: { 
    alignItems: 'center', 
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 20,
    backgroundColor: '#FFFFFF' 
  },
  logo: { 
    width: width * 0.5,
    height: width * 0.25,
    marginBottom: 20, 
    borderRadius: 20
  },
  title: { 
    fontSize: Platform.OS === 'ios' ? 28 : 26, 
    fontWeight: 'bold', 
    color: '#003366', 
    textAlign: 'center', 
    marginBottom: 10,
    paddingHorizontal: 10
  },
  subtitle: { 
    fontSize: Platform.OS === 'ios' ? 16 : 15, 
    color: '#6c757d', 
    textAlign: 'center', 
    marginBottom: 20, 
    lineHeight: 22,
    paddingHorizontal: 10
  },
  carouselContainer: {
    width: '100%',
    marginBottom: 20,
  },
  carousel: { 
    marginBottom: 15 
  },
  carouselContent: {
    paddingLeft: 20, // Padding inicial
  },
  carouselItem: { 
    width: width - 60, // Más estrecho para espaciado
    height: 180, 
    borderRadius: 15, 
    overflow: 'hidden',
    marginRight: 20, // Espacio entre items
    backgroundColor: '#f0f0f0',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  carouselImage: { 
    width: '100%', 
    height: '100%', 
    borderRadius: 15
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#D3D3D3',
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: '#D4AF37',
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  ctaButton: { 
    backgroundColor: '#D4AF37', 
    paddingVertical: 15, 
    paddingHorizontal: 30, 
    borderRadius: 25, 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginTop: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  ctaText: { 
    color: '#FFFFFF', 
    fontSize: 18, 
    fontWeight: 'bold', 
    marginLeft: 10 
  },
  featuredSection: { 
    padding: 20,
    backgroundColor: '#f8f9fa'
  },
  sectionTitle: { 
    fontSize: Platform.OS === 'ios' ? 22 : 20, 
    fontWeight: 'bold', 
    color: '#003366', 
    marginBottom: 20, 
    textAlign: 'center' 
  },
  featureCard: { 
    backgroundColor: '#FFFFFF', 
    borderRadius: 15, 
    padding: 15, 
    marginBottom: 15, 
    flexDirection: 'row',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  featureImageContainer: {
    width: 80,
    height: 80,
    borderRadius: 10,
    overflow: 'hidden',
    marginRight: 15,
    backgroundColor: '#f0f0f0',
  },
  featureImage: { 
    width: '100%', 
    height: '100%'
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: { 
    fontSize: Platform.OS === 'ios' ? 18 : 17, 
    fontWeight: 'bold', 
    color: '#2c3e50', 
    marginBottom: 8 
  },
  featureDesc: { 
    fontSize: Platform.OS === 'ios' ? 14 : 13, 
    color: '#6c757d', 
    marginBottom: 12,
    lineHeight: 18
  },
  featureButton: { 
    backgroundColor: '#28A745', 
    paddingVertical: 8, 
    paddingHorizontal: 15, 
    borderRadius: 20, 
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start'
  },
  featureButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 6
  },
  quickActionsSection: {
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickActionItem: {
    width: (width - 60) / 2,
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    paddingVertical: 20,
    paddingHorizontal: 10,
    borderRadius: 15,
    marginBottom: 15,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  quickActionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#495057',
    marginTop: 8,
    textAlign: 'center',
  },

  /* ----- Modal (copiado/ajustado del ExplorarScreen) ----- */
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
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 40 : 20,
  },
  closeButton: { 
    backgroundColor: '#D4AF37', 
    padding: 12, 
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

  /* ------------------------------------------------------ */

});

export default HomeScreen;

import React, { useState } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  StyleSheet, 
  TouchableOpacity, 
  Linking,
  Image,
  Dimensions,
  Alert
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

export default function AcercaDeScreen({ onClose, navigation, isModal = true }) {
  const [activeSection, setActiveSection] = useState('marketplace');

  const handleOpenURL = async (url, type = 'web') => {
    try {
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', `No se puede abrir ${type}`);
      }
    } catch (error) {
      Alert.alert('Error', `Error al abrir ${type}`);
    }
  };

  const MarketplaceSection = () => (
    <View style={styles.sectionContainer}>
      {/* Header del Marketplace */}
      <View style={styles.headerContainer}>
        <View style={styles.logoContainer}>
          <FontAwesome5 name="store" size={50} color="#D4AF37" />
        </View>
        <Text style={styles.mainTitle}>UPDS Marketplace</Text>
        <Text style={styles.subtitle}>Conectando a la comunidad universitaria</Text>
      </View>

      {/* Qué es UPDS Marketplace */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <FontAwesome5 name="info-circle" size={20} color="#003366" />
          <Text style={styles.cardTitle}>¿Qué es UPDS Marketplace?</Text>
        </View>
        <Text style={styles.description}>
          UPDS Marketplace es una plataforma digital exclusiva para la comunidad universitaria de la 
          Universidad Privada Domingo Savio. Un espacio seguro donde estudiantes, docentes y personal 
          administrativo pueden comprar, vender e intercambiar productos y servicios de manera fácil y confiable.
        </Text>
      </View>

      {/* Misión */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <FontAwesome5 name="bullseye" size={20} color="#D4AF37" />
          <Text style={styles.cardTitle}>Nuestra Misión</Text>
        </View>
        <Text style={styles.description}>
          Facilitar el intercambio comercial dentro de la comunidad universitaria UPDS, 
          promoviendo la economía colaborativa y fortaleciendo los vínculos entre sus miembros, 
          todo en un ambiente seguro y confiable.
        </Text>
      </View>

      {/* Beneficios */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <FontAwesome5 name="star" size={20} color="#007bff" />
          <Text style={styles.cardTitle}>Beneficios del Marketplace</Text>
        </View>
        <View style={styles.benefitsList}>
          <View style={styles.benefitItem}>
            <FontAwesome5 name="shield-alt" size={16} color="#28a745" />
            <Text style={styles.benefitText}>Comunidad confiable y verificada</Text>
          </View>
          <View style={styles.benefitItem}>
            <FontAwesome5 name="money-bill-wave" size={16} color="#28a745" />
            <Text style={styles.benefitText}>Precios accesibles para estudiantes</Text>
          </View>
          <View style={styles.benefitItem}>
            <FontAwesome5 name="handshake" size={16} color="#28a745" />
            <Text style={styles.benefitText}>Transacciones directas sin intermediarios</Text>
          </View>
          <View style={styles.benefitItem}>
            <FontAwesome5 name="clock" size={16} color="#28a745" />
            <Text style={styles.benefitText}>Disponible 24/7 desde tu móvil</Text>
          </View>
          <View style={styles.benefitItem}>
            <FontAwesome5 name="users" size={16} color="#28a745" />
            <Text style={styles.benefitText}>Fortalece la comunidad universitaria</Text>
          </View>
        </View>
      </View>

      {/* Categorías populares */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <FontAwesome5 name="tags" size={20} color="#6f42c1" />
          <Text style={styles.cardTitle}>Categorías Populares</Text>
        </View>
        <View style={styles.categoriesGrid}>
          <View style={styles.categoryItem}>
            <FontAwesome5 name="book" size={24} color="#007bff" />
            <Text style={styles.categoryText}>Libros y Material Académico</Text>
          </View>
          <View style={styles.categoryItem}>
            <FontAwesome5 name="laptop" size={24} color="#17a2b8" />
            <Text style={styles.categoryText}>Tecnología y Gadgets</Text>
          </View>
          <View style={styles.categoryItem}>
            <FontAwesome5 name="tshirt" size={24} color="#e83e8c" />
            <Text style={styles.categoryText}>Ropa y Accesorios</Text>
          </View>
          <View style={styles.categoryItem}>
            <FontAwesome5 name="car" size={24} color="#fd7e14" />
            <Text style={styles.categoryText}>Vehículos y Transporte</Text>
          </View>
        </View>
      </View>

      {/* Estadísticas */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <FontAwesome5 name="chart-line" size={20} color="#28a745" />
          <Text style={styles.cardTitle}>Nuestra Comunidad</Text>
        </View>
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>500+</Text>
            <Text style={styles.statLabel}>Usuarios Activos</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>1,200+</Text>
            <Text style={styles.statLabel}>Artículos Publicados</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>800+</Text>
            <Text style={styles.statLabel}>Transacciones Exitosas</Text>
          </View>
        </View>
      </View>
    </View>
  );

  const UniversidadSection = () => (
    <View style={styles.sectionContainer}>
      {/* Header de la Universidad */}
      <View style={styles.headerContainer}>
        <View style={styles.logoContainer}>
          <FontAwesome5 name="university" size={50} color="#003366" />
        </View>
        <Text style={styles.mainTitle}>Universidad Privada Domingo Savio</Text>
        <Text style={styles.subtitle}>UPDS - Formando líderes del futuro</Text>
      </View>

      {/* Historia */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <FontAwesome5 name="history" size={20} color="#003366" />
          <Text style={styles.cardTitle}>Nuestra Historia</Text>
        </View>
        <Text style={styles.description}>
          La Universidad Privada Domingo Savio (UPDS) fue fundada en 1992 en Santa Cruz de la Sierra, Bolivia. 
          Lleva el nombre del santo patrono de los comunicadores, San Francisco de Sales, 
          cuyo nombre de bautismo era Domingo Savio. Desde sus inicios, la UPDS se ha caracterizado 
          por su compromiso con la excelencia académica y la formación integral de profesionales.
        </Text>
      </View>

      {/* Misión Universitaria */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <FontAwesome5 name="graduation-cap" size={20} color="#D4AF37" />
          <Text style={styles.cardTitle}>Misión Institucional</Text>
        </View>
        <Text style={styles.description}>
          Formar profesionales competentes, íntegros y comprometidos con el desarrollo sostenible 
          de la sociedad, a través de una educación superior de calidad, la investigación científica 
          y la extensión universitaria, fundamentados en valores cristiano-católicos.
        </Text>
      </View>

      {/* Visión */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <FontAwesome5 name="eye" size={20} color="#007bff" />
          <Text style={styles.cardTitle}>Visión 2030</Text>
        </View>
        <Text style={styles.description}>
          Ser una universidad líder en Bolivia, reconocida por su excelencia académica, 
          investigación e innovación, formando profesionales competentes que contribuyan 
          al desarrollo integral y sostenible del país y la región.
        </Text>
      </View>

      {/* Valores */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <FontAwesome5 name="heart" size={20} color="#dc3545" />
          <Text style={styles.cardTitle}>Nuestros Valores</Text>
        </View>
        <View style={styles.valuesList}>
          <View style={styles.valueItem}>
            <FontAwesome5 name="cross" size={16} color="#6f42c1" />
            <Text style={styles.valueText}>Espiritualidad Salesiana</Text>
          </View>
          <View style={styles.valueItem}>
            <FontAwesome5 name="balance-scale" size={16} color="#6f42c1" />
            <Text style={styles.valueText}>Honestidad e Integridad</Text>
          </View>
          <View style={styles.valueItem}>
            <FontAwesome5 name="award" size={16} color="#6f42c1" />
            <Text style={styles.valueText}>Excelencia Académica</Text>
          </View>
          <View style={styles.valueItem}>
            <FontAwesome5 name="hands-helping" size={16} color="#6f42c1" />
            <Text style={styles.valueText}>Solidaridad Social</Text>
          </View>
          <View style={styles.valueItem}>
            <FontAwesome5 name="seedling" size={16} color="#6f42c1" />
            <Text style={styles.valueText}>Responsabilidad Ambiental</Text>
          </View>
        </View>
      </View>

      {/* Facultades */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <FontAwesome5 name="building" size={20} color="#28a745" />
          <Text style={styles.cardTitle}>Nuestras Facultades</Text>
        </View>
        <View style={styles.facultiesList}>
          <Text style={styles.facultyItem}>🎓 Ingeniería y Tecnologías</Text>
          <Text style={styles.facultyItem}>💼 Ciencias Empresariales</Text>
          <Text style={styles.facultyItem}>⚖️ Ciencias Jurídicas y Políticas</Text>
          <Text style={styles.facultyItem}>🏥 Ciencias de la Salud</Text>
          <Text style={styles.facultyItem}>🎨 Arquitectura y Artes</Text>
          <Text style={styles.facultyItem}>🌱 Ciencias Agrícolas y Forestales</Text>
          <Text style={styles.facultyItem}>📚 Humanidades y Comunicación</Text>
        </View>
      </View>

      {/* Campus */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <FontAwesome5 name="map-marker-alt" size={20} color="#fd7e14" />
          <Text style={styles.cardTitle}>Nuestros Campus</Text>
        </View>
        <View style={styles.campusList}>
          <View style={styles.campusItem}>
            <FontAwesome5 name="star" size={16} color="#fd7e14" />
            <Text style={styles.campusText}>
              <Text style={styles.campusName}>Santa Cruz</Text> - Campus Principal
            </Text>
          </View>
          <View style={styles.campusItem}>
            <FontAwesome5 name="map-pin" size={16} color="#fd7e14" />
            <Text style={styles.campusText}>
              <Text style={styles.campusName}>La Paz</Text> - Campus Norte
            </Text>
          </View>
          <View style={styles.campusItem}>
            <FontAwesome5 name="map-pin" size={16} color="#fd7e14" />
            <Text style={styles.campusText}>
              <Text style={styles.campusName}>Cochabamba</Text> - Campus Centro
            </Text>
          </View>
          <View style={styles.campusItem}>
            <FontAwesome5 name="map-pin" size={16} color="#fd7e14" />
            <Text style={styles.campusText}>
              <Text style={styles.campusName}>Tarija</Text> - Campus Sur
            </Text>
          </View>
        </View>
      </View>

      {/* Contacto Universidad */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <FontAwesome5 name="phone" size={20} color="#17a2b8" />
          <Text style={styles.cardTitle}>Contacto Institucional</Text>
        </View>
        <View style={styles.contactList}>
          <TouchableOpacity 
            style={styles.contactItem}
            onPress={() => handleOpenURL('https://www.upds.edu.bo', 'página web')}
          >
            <FontAwesome5 name="globe" size={16} color="#17a2b8" />
            <Text style={styles.contactText}>www.upds.edu.bo</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.contactItem}
            onPress={() => handleOpenURL('tel:+59133466677')}
          >
            <FontAwesome5 name="phone" size={16} color="#17a2b8" />
            <Text style={styles.contactText}>+591 3 346-6677</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.contactItem}
            onPress={() => handleOpenURL('mailto:info@upds.edu.bo')}
          >
            <FontAwesome5 name="envelope" size={16} color="#17a2b8" />
            <Text style={styles.contactText}>info@upds.edu.bo</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header con navegación */}
      <LinearGradient
        colors={['#003366', '#004080']}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>Acerca de</Text>
        {isModal && (
          <TouchableOpacity style={styles.closeButton} onPress={() => navigation.navigate('Home')}>
            <FontAwesome5 name="times" size={20} color="#fff" />
          </TouchableOpacity>
        )}
      </LinearGradient>

      {/* Navegación de secciones */}
      <View style={styles.tabNavigation}>
        <TouchableOpacity
          style={[styles.tabButton, activeSection === 'marketplace' && styles.activeTab]}
          onPress={() => setActiveSection('marketplace')}
        >
          <FontAwesome5 name="store" size={16} color={activeSection === 'marketplace' ? '#fff' : '#003366'} />
          <Text style={[styles.tabText, activeSection === 'marketplace' && styles.activeTabText]}>
            Marketplace
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabButton, activeSection === 'universidad' && styles.activeTab]}
          onPress={() => setActiveSection('universidad')}
        >
          <FontAwesome5 name="university" size={16} color={activeSection === 'universidad' ? '#fff' : '#003366'} />
          <Text style={[styles.tabText, activeSection === 'universidad' && styles.activeTabText]}>
            Universidad
          </Text>
        </TouchableOpacity>
      </View>

      {/* Contenido */}
      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {activeSection === 'marketplace' ? <MarketplaceSection /> : <UniversidadSection />}
        
        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            UPDS Marketplace {new Date().getFullYear()}
          </Text>
          <Text style={styles.footerSubtext}>
            Hecho con ❤️ para la comunidad UPDS
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
    textAlign: 'center',
  },
  closeButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  tabNavigation: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    margin: 10,
    borderRadius: 15,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    backgroundColor: 'transparent',
  },
  activeTab: {
    backgroundColor: '#003366',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#003366',
    marginLeft: 8,
  },
  activeTabText: {
    color: '#fff',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  sectionContainer: {
    padding: 10,
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 30,
    paddingVertical: 20,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 5,
  },
  mainTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#003366',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6c757d',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#003366',
    marginLeft: 12,
    flex: 1,
  },
  description: {
    fontSize: 15,
    color: '#495057',
    lineHeight: 24,
    textAlign: 'justify',
  },
  benefitsList: {
    gap: 12,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  benefitText: {
    fontSize: 15,
    color: '#495057',
    marginLeft: 12,
    flex: 1,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 15,
  },
  categoryItem: {
    width: (width - 60) / 2,
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  categoryText: {
    fontSize: 12,
    color: '#495057',
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#D4AF37',
  },
  statLabel: {
    fontSize: 12,
    color: '#6c757d',
    textAlign: 'center',
    marginTop: 4,
  },
  valuesList: {
    gap: 12,
  },
  valueItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  valueText: {
    fontSize: 15,
    color: '#495057',
    marginLeft: 12,
  },
  facultiesList: {
    gap: 8,
  },
  facultyItem: {
    fontSize: 15,
    color: '#495057',
    paddingVertical: 4,
  },
  campusList: {
    gap: 10,
  },
  campusItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  campusText: {
    fontSize: 15,
    color: '#495057',
    marginLeft: 12,
  },
  campusName: {
    fontWeight: 'bold',
    color: '#003366',
  },
  contactList: {
    gap: 12,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
  },
  contactText: {
    fontSize: 15,
    color: '#17a2b8',
    marginLeft: 12,
    textDecorationLine: 'underline',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 30,
    marginTop: 20,
  },
  footerText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#003366',
    marginBottom: 5,
  },
  footerSubtext: {
    fontSize: 14,
    color: '#6c757d',
    fontStyle: 'italic',
  },
});
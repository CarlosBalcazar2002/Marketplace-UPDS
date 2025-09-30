import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';

const PerfilScreen = ({ onCloseModal }) => {
  const navigation = useNavigation();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');

  useEffect(() => {
    const checkLoginStatus = async () => {
      const token = await AsyncStorage.getItem('token');
      if (token) {
        setIsLoggedIn(true);
        const storedNombre = await AsyncStorage.getItem('nombre');
        const storedEmail = await AsyncStorage.getItem('email');
        setNombre(storedNombre || 'Usuario');
        setEmail(storedEmail || 'email@example.com');
      } else {
        setIsLoggedIn(false);
      }
    };
    checkLoginStatus();
  }, []);

  const handleLogout = async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('nombre');
    await AsyncStorage.removeItem('email');
    navigation.navigate('Login');
    if (onCloseModal) onCloseModal();
  };

  const handleEditProfile = () => {
    navigation.navigate('EditProfile'); // Placeholder
  };

  const handleChangePassword = () => {
    navigation.navigate('ChangePassword'); // Placeholder
  };

  const handleMyArticles = () => {
    navigation.navigate('MyArticles'); // Placeholder
  };

  const handleMyRatings = () => {
    navigation.navigate('MyRatings'); // Placeholder
  };

  const handleMyPromotions = () => {
    navigation.navigate('MyPromotions'); // Placeholder
  };

  const handleMyModerations = () => {
    navigation.navigate('MyModerations'); // Placeholder
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <FontAwesome5 name="user-circle" size={50} color="#D4AF37" />
        <Text style={styles.title}>Mi Perfil UPDS</Text>
        <TouchableOpacity style={styles.closeButton} onPress={onCloseModal}>
          <FontAwesome5 name="times" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
      {isLoggedIn ? (
        <View style={styles.loggedInContainer}>
          <Text style={styles.nombre}>{nombre}</Text>
          <Text style={styles.email}>{email}</Text>
          <TouchableOpacity style={styles.actionButton} onPress={handleEditProfile}>
            <FontAwesome5 name="edit" size={16} color="#FFFFFF" />
            <Text style={styles.buttonText}>Editar Perfil</Text>
          </TouchableOpacity>
          {/* <TouchableOpacity style={styles.actionButton} onPress={handleChangePassword}>
            <FontAwesome5 name="lock" size={16} color="#FFFFFF" />
            <Text style={styles.buttonText}>Cambiar Contraseña</Text>
          </TouchableOpacity> */}
          <TouchableOpacity style={styles.actionButton} onPress={handleMyArticles}>
            <FontAwesome5 name="list" size={16} color="#FFFFFF" />
            <Text style={styles.buttonText}>Ver Mis Artículos</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={handleMyRatings}>
            <FontAwesome5 name="star" size={16} color="#FFFFFF" />
            <Text style={styles.buttonText}>Ver Mis Calificaciones</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={handleMyPromotions}>
            <FontAwesome5 name="tags" size={16} color="#FFFFFF" />
            <Text style={styles.buttonText}>Ver Mis Promociones</Text>
          </TouchableOpacity>
          {/* <TouchableOpacity style={styles.actionButton} onPress={handleMyModerations}>
            <FontAwesome5 name="shield-alt" size={16} color="#FFFFFF" />
            <Text style={styles.buttonText}>Ver Mis Moderaciones</Text>
          </TouchableOpacity> */}
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <FontAwesome5 name="sign-out-alt" size={16} color="#FFFFFF" />
            <Text style={styles.buttonText}>Cerrar Sesión</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.notLoggedInContainer}>
          <Text style={styles.notLoggedText}>No estás logueado</Text>
          <TouchableOpacity style={styles.loginButton} onPress={() => navigation.navigate('Login')}>
            <FontAwesome5 name="sign-in-alt" size={16} color="#FFFFFF" />
            <Text style={styles.buttonText}>Iniciar Sesión</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, width: '100%', padding: 10 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', width: '100%', padding: 10, backgroundColor: 'rgba(0, 51, 102, 0.2)' },
  title: { fontSize: 20, fontWeight: 'bold', color: '#FFFFFF', flex: 1, textAlign: 'center' },
  closeButton: { padding: 5 },
  loggedInContainer: { alignItems: 'center', width: '100%' },
  notLoggedInContainer: { alignItems: 'center', width: '100%' },
  nombre: { fontSize: 24, fontWeight: 'bold', color: '#FFFFFF', marginVertical: 10 },
  email: { fontSize: 18, color: '#D4AF37', marginBottom: 20 },
  actionButton: { backgroundColor: '#D4AF37', paddingVertical: 10, paddingHorizontal: 15, borderRadius: 25, flexDirection: 'row', alignItems: 'center', width: '80%', justifyContent: 'center', marginVertical: 5 },
  logoutButton: { backgroundColor: '#f50000ff', paddingVertical: 10, paddingHorizontal: 15, borderRadius: 25, flexDirection: 'row', alignItems: 'center', width: '80%', justifyContent: 'center', marginVertical: 5 },
  loginButton: { backgroundColor: '#D4AF37', paddingVertical: 10, paddingHorizontal: 15, borderRadius: 25, flexDirection: 'row', alignItems: 'center', width: '80%', justifyContent: 'center', marginVertical: 5 },
  buttonText: { color: '#003366', fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
  notLoggedText: { fontSize: 24, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 20 },
});

export default PerfilScreen;
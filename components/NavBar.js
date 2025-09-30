import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import PerfilScreen from '../screens/PerfilScreen'; 
import AcercaDeScreen from '../screens/AcercaDeScreen';


export default function NavBar({ navigation, handleOpenProfile }) {
  return (
    <View style={styles.navBar}>
      <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Home')}>
        <FontAwesome5 name="home" size={24} color="#D4AF37" />
        <Text style={styles.navText}>Inicio</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Explorar')}>
        <FontAwesome5 name="search" size={24} color="#28A745" />
        <Text style={styles.navText}>Explorar</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.publicarFloatingButton} onPress={() => navigation.navigate('Publicar')}>
        <FontAwesome5 name="plus" size={24} color="#FFFFFF" />
      </TouchableOpacity>

      <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('AcercaDe')}>
        <FontAwesome5 name="info-circle" size={24} color="#8ec6ffff" />
        <Text style={styles.navText}>Acerca De</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.navItem} onPress={handleOpenProfile}>
        <FontAwesome5 name="user" size={24} color="#D4AF37" />
        <Text style={styles.navText}>Perfil</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    height: 70,
    backgroundColor: '#003366',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    position: 'absolute',
    bottom: 0,
    width: '100%',
    paddingHorizontal: 10,
    zIndex: 10,
  },
  navItem: {
    alignItems: 'center',
  },
  navText: {
    color: '#fff',
    fontSize: 12,
  },
  publicarFloatingButton: {
    backgroundColor: '#D4AF37',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
});
